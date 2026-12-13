#pragma once

#include "logger/ws_logger.hpp"

#include <json/json.h>
#include <trantor/net/EventLoop.h>

#include <mutex>
#include <string>
#include <unordered_map>

class EventHub {
 public:
  static EventHub& shared();
  WsPeer join(const std::string& userId, const drogon::WebSocketConnectionPtr& conn, const std::string& ip);
  void leave(const drogon::WebSocketConnectionPtr& conn);
  void refresh();
  void banner(const char* action, const Json::Value& event);

 private:
  void schedule();
  void emit();
  void publish(const Json::Value& row);

  std::mutex mutex;
  std::unordered_map<std::string, WsPeer> connections;
  trantor::TimerId timer;
  bool armed = false;
};
