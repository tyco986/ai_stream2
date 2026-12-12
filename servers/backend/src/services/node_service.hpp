#pragma once

#include <drogon/HttpClient.h>
#include <json/json.h>

#include <string>

class NodeService {
 public:
  Json::Value list();
  bool hasGpu(const std::string& name);
  Json::Value formatNodesInfo(const Json::Value& systems,
                              const Json::Value& details,
                              const Json::Value& stats);

 private:
  Json::Value byte2MB(const Json::Value& bytes);
  Json::Value formatUptime(const Json::Value& info);
  Json::Value formatGpu(const Json::Value& stats);
  Json::Value textOrNull(const Json::Value& object, const char* key);
  Json::Value intOrNull(const Json::Value& object, const char* key);
  Json::Value parseBeszel(const std::string& text);
  std::string beszelToken();
  Json::Value requestBeszel(drogon::HttpMethod method,
                            const std::string& path,
                            const std::string& body,
                            const std::string& authToken);
  Json::Value beszelRecords(const std::string& collection, const std::string& query, const std::string& authToken);
};
