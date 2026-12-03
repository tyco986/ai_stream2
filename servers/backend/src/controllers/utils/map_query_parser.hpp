#pragma once

#include <string>
#include <vector>

namespace map_query_parser {

inline const char* ERR_COLUMNS = "invalid_columns";

std::vector<std::string> columns(const std::string& query, const std::vector<const char*>& allowed);

}
