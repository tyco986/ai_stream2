#include "services/user_service.hpp"

#include "error_tracer/sql.hpp"

#include "constants/preview_const.hpp"
#include "constants/user_const.hpp"
#include "services/utils/searcher.hpp"

#include <stdexcept>
#include <utility>

UserService::UserService(drogon::orm::DbClientPtr dbClient) {
  this->dbClient = std::move(dbClient);
}

Json::Value UserService::row2json(const drogon::orm::Row& row) {
  Json::Value data;
  data[user::KEY_ID] = row["id"].as<std::string>();
  data[user::KEY_USERNAME] = row["username"].as<std::string>();
  data[user::KEY_PASSWD] = row["passwd"].as<std::string>();
  data[user::KEY_ACTIVE] = row["active"].as<bool>();
  data[user::KEY_GROUP_ID] = row["group_id"].isNull() ? Json::Value() : Json::Value(row["group_id"].as<std::string>());
  data[user::KEY_GROUP_NAME] =
      row["group_name"].isNull() ? Json::Value() : Json::Value(row["group_name"].as<std::string>());
  data[user::KEY_LAST_LOGIN] =
      row["last_login"].isNull() ? Json::Value() : Json::Value(row["last_login"].as<std::string>());
  return data;
}

void UserService::initPreset(const std::string& userId) {
  Sql::sync({}, dbClient,
      "INSERT INTO preview_preset (id, user_id, name, layout, mode, slots, active) "
      "SELECT gen_random_uuid(), $1::uuid, $2, $3, $4, $5::jsonb, TRUE "
      "WHERE NOT EXISTS (SELECT 1 FROM preview_preset WHERE user_id = $1::uuid)",
      userId,
      std::string(preview::NAME_DEFAULT),
      std::string(preview::LAYOUT_DEFAULT),
      std::string(preview::MODE_DEFAULT),
      std::string(preview::SLOTS_DEFAULT));
}

Json::Value UserService::login(const Json::Value& username, const Json::Value& passwd) {
  const auto rows = Sql::sync({}, dbClient, 
      "UPDATE \"user\" SET token = gen_random_uuid()::text, last_login = now() "
      "WHERE username = $1 AND passwd = $2 AND active "
      "RETURNING id::text AS id, username, passwd, active, group_id::text AS group_id, "
      "(SELECT user_group.name FROM user_group WHERE user_group.id = \"user\".group_id) AS group_name, "
      "last_login, token",
      username.asString(),
      passwd.asString());
  if (rows.empty()) {
    throw std::runtime_error(user::ERR_LOGIN);
  }
  Json::Value data = row2json(rows[0]);
  data.removeMember(user::KEY_PASSWD);
  data[user::KEY_TOKEN] = rows[0]["token"].as<std::string>();
  return data;
}

Json::Value UserService::me(const std::string& token) {
  const auto rows = Sql::sync({}, dbClient, 
      std::string("SELECT ") + user::SQL_USER + " " + user::SQL_USER_FROM +
          " WHERE \"user\".token = $1 AND \"user\".active",
      token);
  if (rows.empty()) {
    throw std::runtime_error(user::ERR_UNAUTHORIZED);
  }
  Json::Value data = row2json(rows[0]);
  data.removeMember(user::KEY_PASSWD);
  return data;
}

Json::Value UserService::list(const std::string& search, int page, long pageSize) {
  const long offset = static_cast<long>(page - 1) * pageSize;
  const std::string match = Searcher::clause(
      {"\"user\".id", "\"user\".username", "\"user\".active", "\"user\".group_id", "user_group.name"}, 1);
  const std::string from = std::string(user::SQL_USER_FROM) + " WHERE " + match + " ";
  const auto counted = Sql::sync({}, dbClient, "SELECT count(*) AS total " + from, search);
  const auto rows = Sql::sync({}, dbClient, 
      "SELECT " + std::string(user::SQL_USER) + " " + from + "ORDER BY \"user\".username LIMIT $2 OFFSET $3",
      search,
      pageSize,
      offset);
  Json::Value items(Json::arrayValue);
  for (const auto& row : rows) {
    items.append(row2json(row));
  }
  Json::Value data;
  data[user::KEY_ITEMS] = items;
  data[user::KEY_TOTAL] = counted[0]["total"].as<long>();
  data[user::KEY_PAGE] = page;
  data[user::KEY_PAGE_SIZE] = pageSize;
  return data;
}

Json::Value UserService::get(const std::string& userId) {
  const auto rows = Sql::sync({}, dbClient, 
      std::string("SELECT ") + user::SQL_USER + " " + user::SQL_USER_FROM + " WHERE \"user\".id = $1::uuid",
      userId);
  if (rows.empty()) {
    throw std::runtime_error(user::ERR_USER_NOT_FOUND);
  }
  Json::Value data = row2json(rows[0]);
  return data;
}

Json::Value UserService::map(const std::vector<std::string>& columns) {
  const auto rows = Sql::sync({}, dbClient, "SELECT id::text AS id, username FROM \"user\"");
  Json::Value data(Json::objectValue);
  for (const auto& column : columns) {
    data[column] = Json::Value(Json::objectValue);
  }
  for (const auto& row : rows) {
    const auto id = row["id"].as<std::string>();
    for (const auto& column : columns) {
      data[column][row[column].as<std::string>()] = id;
    }
  }
  return data;
}

Json::Value UserService::create(const Json::Value& username,
                                const Json::Value& passwd,
                                const Json::Value& active,
                                const Json::Value& groupId) {
  const std::string group = groupId.isString() ? groupId.asString() : "";
  const auto rows = Sql::sync({}, dbClient,
      "INSERT INTO \"user\" (id, username, passwd, active, group_id) "
      "VALUES (gen_random_uuid(), $1, $2, $3, NULLIF($4, '')::uuid) RETURNING id::text AS id",
      username.asString(),
      passwd.asString(),
      active.asBool(),
      group);
  const std::string id = rows[0]["id"].as<std::string>();
  initPreset(id);
  Json::Value data = get(id);
  return data;
}

Json::Value UserService::update(const std::string& userId,
                                const Json::Value& username,
                                const Json::Value& passwd,
                                const Json::Value& active,
                                const Json::Value& groupId) {
  const Json::Value current = get(userId);
  const bool admin = userId == user::ADMIN_USER_ID;
  const std::string nextGroup = groupId.isString() ? groupId.asString() : "";
  const std::string currentGroup = current[user::KEY_GROUP_ID].isString() ? current[user::KEY_GROUP_ID].asString() : "";
  const bool locked = admin && (username.asString() != current[user::KEY_USERNAME].asString() ||
                                active.asBool() != current[user::KEY_ACTIVE].asBool() || nextGroup != currentGroup);
  if (locked) {
    throw std::runtime_error(user::ERR_USER_LOCKED);
  }
  Sql::sync({}, dbClient, 
      "UPDATE \"user\" SET username = $2, passwd = $3, active = $4, group_id = NULLIF($5, '')::uuid "
      "WHERE id = $1::uuid",
      userId,
      admin ? current[user::KEY_USERNAME].asString() : username.asString(),
      passwd.asString(),
      admin ? current[user::KEY_ACTIVE].asBool() : active.asBool(),
      admin ? currentGroup : nextGroup);
  Json::Value data = get(userId);
  return data;
}

Json::Value UserService::remove(const std::string& userId) {
  if (userId == user::ADMIN_USER_ID) {
    throw std::runtime_error(user::ERR_USER_LOCKED);
  }
  const Json::Value data = get(userId);
  auto transaction = dbClient->newTransaction();
  Sql::sync({}, transaction, "DELETE FROM preview_preset WHERE user_id = $1::uuid", userId);
  Sql::sync({}, transaction, "DELETE FROM \"user\" WHERE id = $1::uuid", userId);
  return data;
}
