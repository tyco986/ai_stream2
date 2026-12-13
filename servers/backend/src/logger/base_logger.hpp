#pragma once

#include <drogon/HttpRequest.h>
#include <drogon/HttpResponse.h>
#include <json/json.h>
#include <spdlog/logger.h>

#include <chrono>
#include <istream>
#include <memory>
#include <mutex>
#include <string>
#include <unordered_map>

class BaseLogger {
 public:
  virtual ~BaseLogger() = default;
  static void setEnabled(bool value);
  static bool enabledValue();
  static Json::Value get(const std::string& page, const std::string& date);
  static Json::Value remove(const std::string& page);
  static void write(const std::string& page, const std::string& text);
  void record(const drogon::HttpRequestPtr& request,
              const drogon::HttpResponsePtr& response,
              std::chrono::steady_clock::time_point started,
              const std::string& error = "",
              const Json::Value& steps = Json::Value(Json::objectValue));

 protected:
  virtual const char* name() const = 0;

 private:
  static Json::StreamWriterBuilder makeWriter();
  static Json::Value readLines(std::istream& input);
  static std::string formatLog(const Json::Value& body);
  static std::string formatSteps(const Json::Value& steps);
  static void formatStepValues(Json::Value& steps);
  void write(const std::string& text);

  static Json::StreamWriterBuilder writer;
  static bool enabled;
  static std::mutex mutex;
  static std::unordered_map<std::string, std::shared_ptr<spdlog::logger>> loggers;
};
