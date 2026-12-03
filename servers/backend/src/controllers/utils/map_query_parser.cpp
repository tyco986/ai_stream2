#include "controllers/utils/map_query_parser.hpp"

#include <stdexcept>
#include <unordered_set>

std::string mapQueryParserTrim(const std::string& text) {
  const auto first = text.find_first_not_of(" \t");
  const auto last = text.find_last_not_of(" \t");
  std::string result;
  if (first != std::string::npos) {
    result = text.substr(first, last - first + 1);
  }
  return result;
}

std::vector<std::string> map_query_parser::columns(const std::string& query,
                                                   const std::vector<const char*>& allowed) {
  std::unordered_set<std::string> allow;
  for (const auto* item : allowed) {
    allow.insert(item);
  }
  std::vector<std::string> picked;
  std::unordered_set<std::string> seen;
  std::size_t start = 0;
  while (start <= query.size() && !query.empty()) {
    const auto comma = query.find(',', start);
    const auto end = comma == std::string::npos ? query.size() : comma;
    const auto part = mapQueryParserTrim(query.substr(start, end - start));
    if (!part.empty() && !allow.contains(part)) {
      throw std::runtime_error(ERR_COLUMNS);
    }
    if (!part.empty() && seen.insert(part).second) {
      picked.push_back(part);
    }
    start = comma == std::string::npos ? query.size() + 1 : end + 1;
  }
  if (picked.empty()) {
    for (const auto* item : allowed) {
      picked.emplace_back(item);
    }
  }
  return picked;
}
