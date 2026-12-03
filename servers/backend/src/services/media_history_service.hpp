#pragma once

#include <json/json.h>
#include <trantor/net/EventLoop.h>

#include <filesystem>
#include <mutex>
#include <string>
#include <utility>
#include <vector>

class MediaHistoryService {
 public:
  Json::Value list(const std::string& filename);
  Json::Value remove(const std::string& filename);
  std::filesystem::path zip(const std::vector<std::pair<std::string, std::filesystem::path>>& files);
  void start();
  void stop();

 private:
  static Json::Value historyData(const std::string& filename);
  static void enable();
  static void disable();
  static void wipe();

  static std::mutex zipMutex;
  static trantor::TimerId autoRemoveTimer;
  static bool autoRemoveArmed;
};
