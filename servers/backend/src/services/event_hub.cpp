#include "services/event_hub.hpp"

#include "constants/event_const.hpp"
#include "constants/response_const.hpp"
#include "logger/ws_logger.hpp"

#include <drogon/drogon.h>

#include <functional>
#include <iterator>
#include <vector>

EventHub& EventHub::shared() {
  static EventHub hub;
  return hub;
}

WsPeer EventHub::join(const std::string& userId, const drogon::WebSocketConnectionPtr& conn, const std::string& ip) {
  WsPeer displaced;
  {
    std::lock_guard<std::mutex> lock(mutex);
    const auto found = connections.find(userId);
    const bool replacing = found != connections.end() && found->second.conn != conn;
    if (replacing) {
      displaced = found->second;
    }
    connections[userId] = WsPeer{conn, ip};
  }
  const bool closing = static_cast<bool>(displaced.conn) && displaced.conn->connected();
  if (closing) {
    displaced.conn->shutdown();
  }
  return displaced;
}

void EventHub::leave(const drogon::WebSocketConnectionPtr& conn) {
  WsPeer removed;
  {
    std::lock_guard<std::mutex> lock(mutex);
    for (auto item = connections.begin(); item != connections.end(); ) {
      const bool same = item->second.conn == conn;
      if (same) {
        removed = item->second;
      }
      item = same ? connections.erase(item) : std::next(item);
    }
  }
  if (removed.conn) {
    WsLogger::close(removed.conn, removed.ip);
  }
}

void EventHub::refresh() {
  drogon::app().getLoop()->runInLoop(std::bind(&EventHub::schedule, this));
}

void EventHub::banner(const char* action, const Json::Value& event) {
  drogon::app().getLoop()->runInLoop(std::bind(&EventHub::publish, this, event::BANNER(action, event)));
}

void EventHub::schedule() {
  auto* loop = drogon::app().getLoop();
  if (armed) {
    loop->invalidateTimer(timer);
  }
  armed = true;
  timer = loop->runAfter(event::REFRESH_QUIET_SECONDS, std::bind(&EventHub::emit, this));
}

void EventHub::emit() {
  armed = false;
  Json::Value signal;
  signal[event::KEY_REFRESH] = true;
  publish(signal);
}

void EventHub::publish(const Json::Value& row) {
  Json::StreamWriterBuilder builder;
  builder[http::JSON_INDENTATION] = "";
  builder[http::JSON_PRECISION_TYPE] = http::JSON_PRECISION_DECIMAL;
  builder[http::JSON_PRECISION] = http::JSON_PRECISION_DIGITS;
  const std::string text = Json::writeString(builder, row);
  std::vector<WsPeer> delivered;
  {
    std::lock_guard<std::mutex> lock(mutex);
    for (const auto& item : connections) {
      const WsPeer& peer = item.second;
      if (peer.conn && peer.conn->connected()) {
        peer.conn->send(text);
        delivered.push_back(peer);
      }
    }
  }
  WsLogger::send(row, text.size(), delivered);
}
