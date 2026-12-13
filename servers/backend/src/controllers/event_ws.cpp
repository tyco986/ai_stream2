#include "controllers/event_ws.hpp"

#include "auth/auth.hpp"
#include "constants/event_const.hpp"
#include "db/database.hpp"
#include "error_tracer/sql.hpp"
#include "logger/ws_logger.hpp"
#include "services/event_hub.hpp"

#include <exception>
#include <stdexcept>

std::string EventWs::token2UserId(const std::string& token) {
  const auto rows = Sql::sync({}, Database::client(),
      "SELECT id::text AS id FROM \"user\" WHERE token = $1 AND active", token);
  if (rows.empty()) {
    throw std::runtime_error(event::ERR_NOT_FOUND);
  }
  const std::string id = rows[0]["id"].as<std::string>();
  return id;
}

void EventWs::handleNewMessage(const drogon::WebSocketConnectionPtr&,
                               std::string&&,
                               const drogon::WebSocketMessageType&) {}

void EventWs::handleNewConnection(const drogon::HttpRequestPtr& request,
                                  const drogon::WebSocketConnectionPtr& conn) {
  std::string userId;
  try {
    userId = token2UserId(AuthFilter::token(request));
  } catch (const std::exception&) {
    conn->shutdown();
  }
  if (!userId.empty()) {
    const std::string ip = request->peerAddr().toIp();
    const WsPeer displaced = EventHub::shared().join(userId, conn, ip);
    WsLogger::open(conn, ip, request);
    if (displaced.conn) {
      WsLogger::close(displaced.conn, displaced.ip);
    }
  }
}

void EventWs::handleConnectionClosed(const drogon::WebSocketConnectionPtr& conn) {
  EventHub::shared().leave(conn);
}
