#include "db/database.hpp"

#include "error_tracer/sql.hpp"

#include "constants/database_const.hpp"

#include <algorithm>
#include <cctype>
#include <chrono>
#include <fstream>
#include <sstream>
#include <stdexcept>
#include <thread>

drogon::orm::DbClientPtr Database::sharedClient;

drogon::orm::DbClientPtr Database::client() {
  return sharedClient;
}

void Database::migrate() {
  connect();
  applyPending();
}

void Database::connect() {
  for (int attempt = 0; attempt < database::CONNECT_ATTEMPTS && !dbClient; ++attempt) {
    try {
      auto client = drogon::orm::DbClient::newPgClient(database::CONNECTION_INFO, 1);
      Sql::sync({}, client, "SELECT 1");
      dbClient = std::move(client);
      sharedClient = dbClient;
    } catch (const std::exception&) {
      std::this_thread::sleep_for(std::chrono::seconds(database::CONNECT_DELAY_SECONDS));
    }
  }
  if (!dbClient) {
    throw std::runtime_error("postgresql unreachable");
  }
}

void Database::applyPending() {
  Sql::sync({}, dbClient, 
      "CREATE TABLE IF NOT EXISTS schema_migrations (version VARCHAR PRIMARY KEY)");
  std::vector<std::filesystem::path> files;
  for (const auto& entry : std::filesystem::directory_iterator(database::MIGRATIONS_DIR)) {
    if (entry.path().extension() == ".sql") {
      files.push_back(entry.path());
    }
  }
  std::sort(files.begin(), files.end());
  for (const auto& file : files) {
    applyFile(file);
  }
}

void Database::applyFile(const std::filesystem::path& path) {
  const auto version = path.filename().string();
  const auto existing = Sql::sync({}, dbClient, 
      "SELECT version FROM schema_migrations WHERE version = $1", version);
  if (existing.empty()) {
    auto transaction = dbClient->newTransaction();
    try {
      for (const auto& statement : statements(path)) {
        Sql::sync({}, transaction, statement);
      }
      Sql::sync({}, transaction, "INSERT INTO schema_migrations (version) VALUES ($1)", version);
    } catch (...) {
      transaction->rollback();
      throw;
    }
  }
}

std::vector<std::string> Database::statements(const std::filesystem::path& path) {
  std::ifstream input(path);
  if (!input) {
    throw std::runtime_error("migration file unreadable");
  }
  std::stringstream buffer;
  buffer << input.rdbuf();
  const std::string source = buffer.str();
  std::vector<std::string> result;
  std::string statement;
  std::string dollar;
  bool quoted = false;
  bool lineComment = false;
  for (size_t index = 0; index < source.size(); ++index) {
    const char current = source[index];
    const char next = index + 1 < source.size() ? source[index + 1] : '\0';
    statement.push_back(current);
    if (lineComment) {
      lineComment = current != '\n';
    } else if (!dollar.empty()) {
      if (source.compare(index, dollar.size(), dollar) == 0) {
        statement.append(dollar, 1, std::string::npos);
        index += dollar.size() - 1;
        dollar.clear();
      }
    } else if (quoted) {
      if (current == '\'' && next == '\'') {
        statement.push_back(next);
        ++index;
      }
      quoted = current != '\'' || next == '\'';
    } else if (current == '-' && next == '-') {
      statement.push_back(next);
      ++index;
      lineComment = true;
    } else if (current == '\'') {
      quoted = true;
    } else if (current == '$') {
      size_t cursor = index + 1;
      while (cursor < source.size() &&
             (std::isalnum(static_cast<unsigned char>(source[cursor])) || source[cursor] == '_')) {
        ++cursor;
      }
      if (cursor < source.size() && source[cursor] == '$') {
        dollar = source.substr(index, cursor - index + 1);
        statement.append(dollar, 1, std::string::npos);
        index = cursor;
      }
    } else if (current == ';') {
      const auto begin = statement.find_first_not_of(" \t\r\n");
      if (begin != std::string::npos) {
        result.push_back(statement.substr(begin));
      }
      statement.clear();
    }
  }
  const auto begin = statement.find_first_not_of(" \t\r\n");
  if (begin != std::string::npos) {
    result.push_back(statement.substr(begin));
  }
  return result;
}
