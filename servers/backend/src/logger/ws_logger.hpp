#pragma once

#include <drogon/HttpRequest.h>
#include <drogon/WebSocketConnection.h>
#include <json/json.h>

#include <cstddef>
#include <string>
#include <vector>

struct WsPeer {
  drogon::WebSocketConnectionPtr conn;
  std::string ip;
};

class WsLogger {
 public:
  static void open(const drogon::WebSocketConnectionPtr& conn,
                   const std::string& ip,
                   const drogon::HttpRequestPtr& request);
  static void close(const drogon::WebSocketConnectionPtr& conn, const std::string& ip);
  static void send(const Json::Value& output, std::size_t outBytes, const std::vector<WsPeer>& peers);

 private:
  static std::string timestamp();
  static std::string connectionId(const drogon::WebSocketConnectionPtr& conn);
  static std::string encode(const Json::Value& value);
  static std::string connectionsText(const std::vector<WsPeer>& peers);
  static void write(const char* event,
                    const std::vector<WsPeer>& peers,
                    const Json::Value& output,
                    std::size_t outBytes,
                    const Json::Value& header,
                    bool withHeader);
};
