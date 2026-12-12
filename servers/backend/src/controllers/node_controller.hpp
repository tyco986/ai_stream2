#pragma once

#include "constants/device_const.hpp"
#include "logger/device_logger.hpp"
#include "services/node_service.hpp"

#include <drogon/HttpController.h>

#include <functional>

class NodeController : public drogon::HttpController<NodeController> {
 public:
  METHOD_LIST_BEGIN
  ADD_METHOD_TO(NodeController::getNodesInfo, device::PATH_LIST, drogon::Get, "AuthFilter");
  METHOD_LIST_END

  void getNodesInfo(const drogon::HttpRequestPtr& request,
            std::function<void(const drogon::HttpResponsePtr&)>&& callback);

 private:
  NodeService service;
  DeviceLogger logger;
};
