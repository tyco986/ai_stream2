#include "services/node_service.hpp"

#include "constants/device_const.hpp"

#include <drogon/HttpClient.h>

#include <map>
#include <memory>
#include <stdexcept>

Json::Value NodeService::byte2MB(const Json::Value& bytes) {
  const bool present = bytes.isNumeric();
  Json::Value value(Json::nullValue);
  if (present) {
    value = static_cast<Json::UInt64>(bytes.asUInt64() / device::BYTES_PER_MB);
  }
  return value;
}

Json::Value NodeService::formatUptime(const Json::Value& info) {
  const bool present = info.isMember("u") && info["u"].isNumeric();
  Json::Value uptime(Json::nullValue);
  if (present) {
    const auto seconds = info["u"].asUInt64();
    uptime = Json::Value(Json::objectValue);
    uptime[device::KEY_DAYS] = static_cast<Json::UInt64>(seconds / device::SECONDS_PER_DAY);
    uptime[device::KEY_HOURS] = static_cast<Json::UInt64>((seconds % device::SECONDS_PER_DAY) / device::SECONDS_PER_HOUR);
    uptime[device::KEY_MINUTES] = static_cast<Json::UInt64>((seconds % device::SECONDS_PER_HOUR) / device::SECONDS_PER_MINUTE);
  }
  return uptime;
}

Json::Value NodeService::textOrNull(const Json::Value& object, const char* key) {
  const bool present = object.isMember(key) && object[key].isString();
  Json::Value value(Json::nullValue);
  if (present) {
    value = object[key].asString();
  }
  return value;
}

Json::Value NodeService::intOrNull(const Json::Value& object, const char* key) {
  const bool present = object.isMember(key) && object[key].isNumeric();
  Json::Value value(Json::nullValue);
  if (present) {
    value = object[key].asInt();
  }
  return value;
}

Json::Value NodeService::formatGpu(const Json::Value& stats) {
  Json::Value gpus(Json::objectValue);
  const Json::Value source = stats.isMember("g") && stats["g"].isObject() ? stats["g"] : Json::Value(Json::objectValue);
  for (const auto& name : source.getMemberNames()) {
    const Json::Value& item = source[name];
    const double total = item.isMember("mt") && item["mt"].isNumeric() ? item["mt"].asDouble() : 0;
    const double used = item.isMember("mu") && item["mu"].isNumeric() ? item["mu"].asDouble() : 0;
    Json::Value gpu(Json::objectValue);
    gpu[device::KEY_NAME] = textOrNull(item, "n");
    gpu[device::KEY_MEMORY_TOTAL] = static_cast<Json::UInt64>(total + 0.5);
    gpu[device::KEY_MEMORY_USED] = static_cast<Json::UInt64>(used + 0.5);
    gpu[device::KEY_UTILIZATION] = item.isMember("u") && item["u"].isNumeric() ? item["u"].asDouble() : 0;
    gpus[name] = gpu;
  }
  return gpus;
}

Json::Value NodeService::formatNodesInfo(const Json::Value& systems,
                                           const Json::Value& details,
                                           const Json::Value& stats) {
  std::map<std::string, Json::Value> detailById;
  std::map<std::string, Json::Value> statsById;
  for (const auto& item : details) {
    detailById.emplace(item["id"].asString(), item);
  }
  for (const auto& item : stats) {
    const std::string id = item["system"].asString();
    if (statsById.find(id) == statsById.end()) {
      statsById.emplace(id, item.isMember("stats") ? item["stats"] : Json::Value(Json::objectValue));
    }
  }
  Json::Value data(Json::objectValue);
  for (const auto& system : systems) {
    const std::string id = system["id"].asString();
    const Json::Value info = system.isMember("info") && system["info"].isObject() ? system["info"] : Json::Value(Json::objectValue);
    const auto detailFound = detailById.find(id);
    const Json::Value detail = detailFound == detailById.end() ? Json::Value(Json::objectValue) : detailFound->second;
    const auto statsFound = statsById.find(id);
    const bool hasStats = statsFound != statsById.end();
    const Json::Value stat = hasStats ? statsFound->second : Json::Value(Json::objectValue);
    const bool hasMemory = hasStats && stat.isMember("mem") && stat["mem"].isArray() && stat["mem"].size() >= 2;
    Json::Value node(Json::objectValue);
    Json::Value systemNode(Json::objectValue);
    systemNode[device::KEY_NAME] = system.isMember("name") ? system["name"].asString() : "";
    systemNode[device::KEY_HOST] = system.isMember("host") ? system["host"].asString() : "";
    systemNode[device::KEY_STATUS] = system.isMember("status") ? system["status"].asString() : "";
    systemNode[device::KEY_HOSTNAME] = textOrNull(detail, "hostname");
    systemNode[device::KEY_OS_NAME] = textOrNull(detail, "os_name");
    systemNode[device::KEY_KERNEL] = textOrNull(detail, "kernel");
    systemNode[device::KEY_ARCH] = textOrNull(detail, "arch");
    systemNode[device::KEY_UPTIME] = formatUptime(info);
    Json::Value cpu(Json::objectValue);
    cpu[device::KEY_MODEL] = textOrNull(detail, "cpu");
    cpu[device::KEY_CORES] = intOrNull(detail, "cores");
    cpu[device::KEY_THREADS] = intOrNull(detail, "threads");
    cpu[device::KEY_UTILIZATION] = hasStats && stat.isMember("cpu") && stat["cpu"].isNumeric() ? Json::Value(stat["cpu"].asDouble()) : Json::Value(Json::nullValue);
    Json::Value memory(Json::objectValue);
    memory[device::KEY_TOTAL] = hasMemory ? byte2MB(stat["mem"][0]) : Json::Value(Json::nullValue);
    memory[device::KEY_USED] = hasMemory ? byte2MB(stat["mem"][1]) : Json::Value(Json::nullValue);
    node[device::KEY_SYSTEM] = systemNode;
    node[device::KEY_CPU] = cpu;
    node[device::KEY_MEMORY] = memory;
    node[device::KEY_GPU] = hasStats ? formatGpu(stat) : Json::Value(Json::objectValue);
    data[id] = node;
  }
  return data;
}

Json::Value NodeService::list() {
  const std::string authToken = beszelToken();
  const Json::Value systems = beszelRecords(device::COLLECTION_SYSTEMS, "", authToken);
  const Json::Value details = beszelRecords(device::COLLECTION_DETAILS, "", authToken);
  const Json::Value stats = beszelRecords(device::COLLECTION_STATS, device::STATS_QUERY, authToken);
  Json::Value data = formatNodesInfo(systems, details, stats);
  return data;
}

bool NodeService::hasGpu(const std::string& name) {
  const Json::Value nodes = list();
  bool ready = false;
  for (const auto& id : nodes.getMemberNames()) {
    const Json::Value& item = nodes[id];
    const Json::Value system = item.isMember(device::KEY_SYSTEM) ? item[device::KEY_SYSTEM] : Json::Value();
    const std::string systemName = system.isMember(device::KEY_NAME) && system[device::KEY_NAME].isString()
        ? system[device::KEY_NAME].asString()
        : "";
    const Json::Value gpu = item.isMember(device::KEY_GPU) && item[device::KEY_GPU].isObject()
        ? item[device::KEY_GPU]
        : Json::Value(Json::objectValue);
    ready = ready || (!name.empty() && systemName == name && !gpu.empty());
  }
  return ready;
}

Json::Value NodeService::parseBeszel(const std::string& text) {
  Json::Value body;
  Json::CharReaderBuilder builder;
  std::string errors;
  const std::unique_ptr<Json::CharReader> reader(builder.newCharReader());
  const bool parsed = reader->parse(text.data(), text.data() + text.size(), &body, &errors);
  if (!parsed) {
    throw std::runtime_error(errors);
  }
  return body;
}

std::string NodeService::beszelToken() {
  Json::Value payload(Json::objectValue);
  payload["identity"] = device::HUB_IDENTITY;
  payload["password"] = device::HUB_PASSWORD;
  Json::StreamWriterBuilder writer;
  writer["indentation"] = "";
  const Json::Value body = requestBeszel(drogon::Post, device::AUTH_PATH, Json::writeString(writer, payload), "");
  const bool present = body.isMember("token") && body["token"].isString();
  if (!present) {
    throw std::runtime_error(device::MSG_LIST_ERROR);
  }
  return body["token"].asString();
}

Json::Value NodeService::requestBeszel(drogon::HttpMethod method,
                                       const std::string& path,
                                       const std::string& body,
                                       const std::string& authToken) {
  auto client = drogon::HttpClient::newHttpClient(device::HUB_BASE_URL);
  auto request = drogon::HttpRequest::newHttpRequest();
  request->setMethod(method);
  request->setPath(path);
  if (!authToken.empty()) {
    request->addHeader("authorization", std::string(device::AUTH_PREFIX) + authToken);
  }
  if (!body.empty()) {
    request->setContentTypeCode(drogon::CT_APPLICATION_JSON);
    request->setBody(body);
  }
  const auto result = client->sendRequest(request, device::REQUEST_TIMEOUT_SECONDS);
  const bool ok = result.first == drogon::ReqResult::Ok && result.second &&
                  result.second->statusCode() == drogon::k200OK;
  if (!ok) {
    throw std::runtime_error(device::MSG_LIST_ERROR);
  }
  return parseBeszel(std::string(result.second->getBody()));
}

Json::Value NodeService::beszelRecords(const std::string& collection,
                                       const std::string& query,
                                       const std::string& authToken) {
  Json::Value items(Json::arrayValue);
  int page = 1;
  int total = 1;
  while ((page - 1) * device::PAGE_SIZE < total) {
    const std::string path = std::string(device::RECORDS_PREFIX) + collection + device::RECORDS_SUFFIX +
                             "?page=" + std::to_string(page) + "&perPage=" + std::to_string(device::PAGE_SIZE) + query;
    const Json::Value body = requestBeszel(drogon::Get, path, "", authToken);
    total = body.isMember("totalItems") && body["totalItems"].isNumeric() ? body["totalItems"].asInt() : 0;
    const Json::Value pageItems = body.isMember("items") && body["items"].isArray() ? body["items"] : Json::Value(Json::arrayValue);
    for (const auto& item : pageItems) {
      items.append(item);
    }
    page += 1;
  }
  return items;
}
