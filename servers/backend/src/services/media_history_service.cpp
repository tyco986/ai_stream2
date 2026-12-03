#include "services/media_history_service.hpp"

#include "constants/media_const.hpp"

#include <drogon/drogon.h>
#include <zip.h>

#include <chrono>
#include <ctime>
#include <stdexcept>

std::mutex MediaHistoryService::zipMutex;
trantor::TimerId MediaHistoryService::autoRemoveTimer;
bool MediaHistoryService::autoRemoveArmed = false;

Json::Value MediaHistoryService::historyData(const std::string& filename) {
  Json::Value data(Json::objectValue);
  const std::filesystem::path dir(media::HISTORY_DIR);
  const bool present = std::filesystem::is_directory(dir);
  const std::filesystem::directory_iterator end;
  std::filesystem::directory_iterator entry = present
      ? std::filesystem::directory_iterator(dir, std::filesystem::directory_options::skip_permission_denied)
      : end;
  for (; entry != end; ++entry) {
    const std::string name = entry->path().filename().string();
    const bool zip = entry->is_regular_file() && entry->path().extension() == media::DOWNLOAD_SUFFIX;
    const bool match = zip && (filename.empty() || name == filename);
    if (match) {
      data[name] = Json::Value(Json::objectValue);
    }
  }
  return data;
}

Json::Value MediaHistoryService::list(const std::string& filename) {
  std::lock_guard<std::mutex> lock(zipMutex);
  const Json::Value data = historyData(filename);
  return data;
}

Json::Value MediaHistoryService::remove(const std::string& filename) {
  std::lock_guard<std::mutex> lock(zipMutex);
  const Json::Value data = historyData(filename);
  const bool missing = !filename.empty() && !data.isMember(filename);
  if (!missing) {
    for (const auto& name : data.getMemberNames()) {
      std::filesystem::remove(std::filesystem::path(media::HISTORY_DIR) / name);
    }
  }
  return data;
}

std::filesystem::path MediaHistoryService::zip(
    const std::vector<std::pair<std::string, std::filesystem::path>>& files) {
  std::filesystem::create_directories(media::HISTORY_DIR);
  const std::time_t now = std::time(nullptr);
  std::tm local{};
  localtime_r(&now, &local);
  char stamp[32];
  std::strftime(stamp, sizeof(stamp), media::DOWNLOAD_TIME_FORMAT, &local);
  const std::filesystem::path archive =
      std::filesystem::path(media::HISTORY_DIR) /
      (std::string(media::DOWNLOAD_PREFIX) + stamp + "-" +
       std::to_string(std::chrono::steady_clock::now().time_since_epoch().count()) + media::DOWNLOAD_SUFFIX);
  std::lock_guard<std::mutex> lock(zipMutex);
  int zipError = 0;
  zip_t* handle = zip_open(archive.c_str(), ZIP_CREATE | ZIP_TRUNCATE, &zipError);
  bool packed = handle != nullptr;
  for (const auto& file : files) {
    zip_source_t* source = packed ? zip_source_file_create(file.second.c_str(), 0, -1, nullptr) : nullptr;
    const zip_int64_t added = source ? zip_file_add(handle, file.first.c_str(), source, ZIP_FL_ENC_UTF_8) : -1;
    if (added < 0 && source) {
      zip_source_free(source);
    }
    packed = packed && added >= 0;
  }
  const int closed = handle && packed ? zip_close(handle) : -1;
  if (handle && (!packed || closed != 0)) {
    zip_discard(handle);
  }
  if (!packed || closed != 0) {
    std::filesystem::remove(archive);
    throw std::runtime_error(media::ERR_ZIP);
  }
  return archive;
}

void MediaHistoryService::enable() {
  auto* loop = drogon::app().getLoop();
  if (autoRemoveArmed) {
    loop->invalidateTimer(autoRemoveTimer);
  }
  autoRemoveArmed = true;
  autoRemoveTimer = loop->runEvery(media::HISTORY_AUTO_REMOVE_SECONDS, &MediaHistoryService::wipe);
}

void MediaHistoryService::disable() {
  auto* loop = drogon::app().getLoop();
  if (autoRemoveArmed) {
    loop->invalidateTimer(autoRemoveTimer);
  }
  autoRemoveArmed = false;
}

void MediaHistoryService::wipe() {
  std::unique_lock<std::mutex> lock(zipMutex, std::try_to_lock);
  const bool ready = lock.owns_lock() && std::filesystem::is_directory(media::HISTORY_DIR);
  if (ready) {
    const Json::Value chosen = historyData("");
    for (const auto& name : chosen.getMemberNames()) {
      std::filesystem::remove(std::filesystem::path(media::HISTORY_DIR) / name);
    }
  }
}

void MediaHistoryService::start() {
  drogon::app().getLoop()->runInLoop(&MediaHistoryService::enable);
}

void MediaHistoryService::stop() {
  drogon::app().getLoop()->runInLoop(&MediaHistoryService::disable);
}
