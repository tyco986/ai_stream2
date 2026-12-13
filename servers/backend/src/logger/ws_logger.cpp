#include "logger/ws_logger.hpp"

#include "constants/event_const.hpp"
#include "constants/response_const.hpp"
#include "constants/service_log.hpp"
#include "logger/base_logger.hpp"

#include <json/json.h>

#include <chrono>
#include <cstdint>
#include <ctime>
#include <iomanip>
#include <sstream>

std::string WsLogger::timestamp() {
  const auto now = std::chrono::system_clock::now();
  const auto time = std::chrono::system_clock::to_time_t(now);
  const auto milliseconds =
      std::chrono::duration_cast<std::chrono::milliseconds>(now.time_since_epoch()) % 1000;
  std::tm local{};
  localtime_r(&time, &local);
  std::ostringstream text;
  text << std::put_time(&local, "%Y-%m-%d %H:%M:%S.") << std::setfill('0') << std::setw(3)
       << milliseconds.count();
  const std::string stamp = text.str();
  return stamp;
}

std::string WsLogger::connectionId(const drogon::WebSocketConnectionPtr& conn) {
  std::ostringstream text;
  text << std::hex << reinterpret_cast<std::uintptr_t>(conn.get());
  const std::string id = text.str();
  return id;
}

std::string WsLogger::encode(const Json::Value& value) {
  Json::StreamWriterBuilder writer;
  writer[http::JSON_EMIT_UTF8] = true;
  writer[http::JSON_INDENTATION] = "";
  writer[http::JSON_PRECISION_TYPE] = http::JSON_PRECISION_DECIMAL;
  writer[http::JSON_PRECISION] = http::JSON_PRECISION_DIGITS;
  std::string text = Json::writeString(writer, value);
  const bool trailingNewline = !text.empty() && text.back() == '\n';
  if (trailingNewline) {
    text.pop_back();
  }
  return text;
}

std::string WsLogger::connectionsText(const std::vector<WsPeer>& peers) {
  Json::Value peerMap(Json::objectValue);
  for (const WsPeer& peer : peers) {
    peerMap[connectionId(peer.conn)] = peer.ip;
  }
  const std::string text = std::string("{\"") + service_log::KEY_TOTAL + "\":" + std::to_string(peers.size()) +
                           ",\"" + service_log::KEY_PEERS + "\":" + encode(peerMap) + "}";
  return text;
}

void WsLogger::write(const char* event,
                     const std::vector<WsPeer>& peers,
                     const Json::Value& output,
                     std::size_t outBytes,
                     const Json::Value& header,
                     bool withHeader) {
  if (BaseLogger::enabledValue()) {
    std::string line = "{";
    line += "\"";
    line += service_log::KEY_TS;
    line += "\":";
    line += encode(timestamp());
    line += ",\"";
    line += service_log::KEY_EVENT;
    line += "\":";
    line += encode(event);
    line += ",\"";
    line += service_log::KEY_URL;
    line += "\":";
    line += encode(event::PATH_WS);
    line += ",\"";
    line += service_log::KEY_CONNECTIONS;
    line += "\":";
    line += connectionsText(peers);
    line += ",\"";
    line += service_log::KEY_OUTPUT;
    line += "\":";
    line += encode(output);
    line += ",\"";
    line += service_log::KEY_OUT_BYTES;
    line += "\":";
    line += std::to_string(outBytes);
    line += ",\"";
    line += service_log::KEY_ERROR;
    line += "\":\"\"";
    if (withHeader) {
      line += ",\"";
      line += service_log::KEY_HEADER;
      line += "\":";
      line += encode(header);
    }
    line += "}";
    BaseLogger::write(service_log::WS_DIR, line);
  }
}

void WsLogger::open(const drogon::WebSocketConnectionPtr& conn,
                    const std::string& ip,
                    const drogon::HttpRequestPtr& request) {
  Json::Value header(Json::objectValue);
  for (std::size_t index = 0; index < service_log::HEADER_COUNT; ++index) {
    const char* name = service_log::HEADERS[index];
    const std::string value = request->getHeader(name);
    if (!value.empty()) {
      header[name] = value;
    }
  }
  const std::vector<WsPeer> peers{{conn, ip}};
  write(service_log::EVENT_OPEN, peers, Json::Value(Json::objectValue), 0, header, true);
}

void WsLogger::close(const drogon::WebSocketConnectionPtr& conn, const std::string& ip) {
  const std::vector<WsPeer> peers{{conn, ip}};
  write(service_log::EVENT_CLOSE, peers, Json::Value(Json::objectValue), 0, Json::Value(Json::objectValue), false);
}

void WsLogger::send(const Json::Value& output, std::size_t outBytes, const std::vector<WsPeer>& peers) {
  write(service_log::EVENT_SEND, peers, output, outBytes, Json::Value(Json::objectValue), false);
}
