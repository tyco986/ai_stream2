#pragma once

#include <json/json.h>

#include <string>
#include <vector>

namespace model {

// paths
inline const char* PATH_LIST = "/backend/models";
inline const char* PATH_IMPORT = "/backend/models/import";
inline const char* PATH_BATCH_CREATE = "/backend/models/batch/create";
inline const char* PATH_BATCH_BUILD = "/backend/models/batch/build";
inline const char* PATH_BATCH_STATUS = "/backend/models/batch/status";
inline const char* PATH_BATCH_REMOVE = "/backend/models/batch/remove";
inline const char* PATH_ITEM = "/backend/models/{model_id}";
inline const char* PATH_BUILD = "/backend/models/{model_id}/build";
inline const char* PATH_STATUS = "/backend/models/{model_id}/status";
inline const char* PATH_UPLOAD = "/backend/models/{model_id}/upload";
inline const char* PATH_MAP = "/backend/models/map";
inline const char* PATH_TYPES = "/backend/models/types";
inline const char* PATH_EXPORT_ONNX = "/ai_stream2/export_onnx/export";
inline const char* PATH_EXPORT_TRT = "/ai_stream2/export_trt/export";
inline const char* PATH_EXPORT_ONNX_HEALTH = "/ai_stream2/export_onnx/health";
inline const char* PATH_EXPORT_TRT_HEALTH = "/ai_stream2/export_trt/health";
inline const char* EXPORT_ONNX_HOST = "ai_stream2_export_onnx_";
inline const char* EXPORT_TRT_HOST = "ai_stream2_export_trt_";
inline const char* COMPUTE_SUFFIX = "-compute";
inline const double EXPORT_HEALTH_TIMEOUT_SECONDS = 10;
inline const char* STEP_PACK = "pack";
inline const char* STEP_ONNX = "onnx";
inline const char* STEP_TRT = "trt";

// keys
inline const char* KEY_ITEMS = "items";
inline const char* KEY_IDS = "ids";
inline const char* KEY_UPDATED_COUNT = "updated_count";
inline const char* KEY_FAILED_COUNT = "failed_count";
inline const char* KEY_SKIPPED_COUNT = "skipped_count";
inline const char* KEY_UPDATED_ROWS = "updated_rows";
inline const char* KEY_FAILED_ROWS = "failed_rows";
inline const char* KEY_SKIPPED_ROWS = "skipped_rows";
inline const char* KEY_TOTAL = "total";
inline const char* KEY_PAGE = "page";
inline const char* KEY_PAGE_SIZE = "page_size";
inline const char* KEY_ID = "id";
inline const char* KEY_NAME = "name";
inline const char* KEY_NODE = "node";
inline const char* KEY_TYPE = "type";
inline const char* KEY_VERSION = "version";
inline const char* KEY_BATCH_SIZE = "batch_size";
inline const char* KEY_BATCH_MODE = "batch_mode";
inline const char* KEY_INPUT_TENSORS = "input_tensors";
inline const char* KEY_OUTPUT_TENSORS = "output_tensors";
inline const char* KEY_PRECISION = "precision";
inline const char* KEY_OPT_LEVEL = "opt_level";
inline const char* KEY_DEVICE = "device";
inline const char* KEY_WORKSPACE = "workspace";
inline const char* KEY_STATIC_PLUGIN = "static_plugin";
inline const char* KEY_MAX_DET = "max_det";
inline const char* KEY_CONF = "conf";
inline const char* KEY_IOU = "iou";
inline const char* KEY_WIDTH = "width";
inline const char* KEY_HEIGHT = "height";
inline const char* KEY_NUM_CLASS = "num_class";
inline const char* KEY_CLASSES = "classes";
inline const char* KEY_SOURCE_SUFFIXES = "source_suffixes";
inline const char* KEY_OPTIONS = "options";
inline const char* KEY_SOURCE_PATH = "source_path";
inline const char* KEY_SOURCE_NAME = "source_name";
inline const char* KEY_ENGINE_PATH = "engine_path";
inline const char* KEY_ENGINE_NAME = "engine_name";
inline const char* KEY_STATUS = "status";
inline const char* KEY_BUILT_AT = "built_at";
inline const char* KEY_TRT_VERSION = "trt_version";
inline const char* KEY_EVER_BUILT = "ever_built";
inline const char* FIELD_FILE = "file";
inline const char* FIELD_INPUT = "input";
inline const char* FIELD_CONFIG = "config";
inline const char* CONFIG_FILENAME = "config.yaml";
inline const char* MULTIPART_BOUNDARY = "ai_stream2_model_build";
inline const char* MULTIPART_CONTENT_TYPE = "multipart/form-data; boundary=ai_stream2_model_build";

// dirs
inline const char* SOURCE_DIR = "/root/models/source";
inline const char* ENGINE_DIR = "/root/models/engine";
inline const char* SUFFIX_PT = ".pt";
inline const char* SUFFIX_PTH = ".pth";
inline const char* SUFFIX_ONNX = ".onnx";
inline const char* SUFFIX_ONNX_DATA = ".onnx.data";
inline const char* SUFFIX_ZIP = ".zip";
inline const char* SUFFIX_ENGINE = ".engine";
inline const char* FILE_LABELS = "labels.txt";
inline const char* FILE_META = "meta.json";
inline const char* UPLOAD_DIR = "/root/tmp";

// types
inline const char* AVAILABLE_BATCH_MODES[] = {"static", "dynamic"};
inline const char* AVAILABLE_PRECISIONS[] = {"fp16"};
inline const int AVAILABLE_BATCH_RANGE[] = {1, 128};
inline const char* VALUE_UNAVAILABLE = "unavailable";
inline const char* STATUS_NOT_BUILT = "not_built";
inline const char* STATUS_BUILDING = "building";
inline const char* STATUS_BUILT = "built";
inline const char* ERR_BUILDING = "model_err_building";
inline const char* ERR_IMPORT = "model_err_import";
inline const char* ERR_NAME = "model_err_name";
inline const char* ERR_BUILT = "model_err_built";
inline const char* ERR_OCCUPIED = "model_err_occupied";
inline const char* ERR_NODE = "model_err_node";
inline const char* SECTION_EXPORT_ONNX = "export_onnx";
inline const char* SECTION_EXPORT_TRT = "export_trt";
inline const char* SECTION_SOURCE_SUFFIXES = "source_suffixes";
inline const char* SECTION_OPTIONS = "options";

inline Json::Value ROW() {
  Json::Value node;
  node[KEY_ID] = Json::Value();
  node[KEY_NAME] = Json::Value();
  node[KEY_NODE] = Json::Value();
  node[KEY_TYPE] = Json::Value();
  node[KEY_VERSION] = Json::Value();
  node[KEY_BATCH_SIZE] = 1;
  node[KEY_BATCH_MODE] = "dynamic";
  node[KEY_INPUT_TENSORS] = Json::Value();
  node[KEY_OUTPUT_TENSORS] = Json::Value();
  node[KEY_PRECISION] = "fp16";
  node[KEY_OPT_LEVEL] = Json::Value();
  node[KEY_DEVICE] = 0;
  node[KEY_WORKSPACE] = 8192;
  node[KEY_STATIC_PLUGIN] = Json::Value();
  node[KEY_MAX_DET] = Json::Value();
  node[KEY_CONF] = Json::Value();
  node[KEY_IOU] = Json::Value();
  node[KEY_NUM_CLASS] = Json::Value();
  node[KEY_CLASSES] = Json::Value();
  node[KEY_SOURCE_PATH] = Json::Value();
  node[KEY_SOURCE_NAME] = Json::Value();
  node[KEY_ENGINE_NAME] = Json::Value();
  node[KEY_STATUS] = STATUS_NOT_BUILT;
  node[KEY_BUILT_AT] = Json::Value();
  node[KEY_TRT_VERSION] = Json::Value();
  node[KEY_EVER_BUILT] = false;
  return node;
}

inline Json::Value BATCH_DATA() {
  Json::Value node;
  node[KEY_UPDATED_ROWS] = Json::Value(Json::arrayValue);
  node[KEY_FAILED_ROWS] = Json::Value(Json::arrayValue);
  node[KEY_SKIPPED_ROWS] = Json::Value(Json::arrayValue);
  node[KEY_UPDATED_COUNT] = Json::UInt64(0);
  node[KEY_FAILED_COUNT] = Json::UInt64(0);
  node[KEY_SKIPPED_COUNT] = Json::UInt64(0);
  return node;
}

// recipes
inline const char* RECIPE_TEXT = R"({
  "YOLO10-DET": {
    "source_suffixes": [".pt", ".pth"],
    "options": {"precision": ["fp16", "fp32"], "batch_mode": ["dynamic", "static"], "size": {"1280x1280": {"width": 1280, "height": 1280}, "640x640": {"width": 640, "height": 640}, "320x320": {"width": 320, "height": 320}, "1280x736": {"width": 1280, "height": 736}, "640x384": {"width": 640, "height": 384}, "320x192": {"width": 320, "height": 192}}, "opt_level": [0, 1, 2, 3, 4, 5]},
    "export_onnx": {"name": "null", "size": {"width": 640, "height": 640}, "opset": "18", "batch_size": "null", "batch_mode": "dynamic", "simplify": "false", "max_det": "30", "conf": "0.25", "iou": "unavailable"},
    "export_trt": {"name": "null", "batch_size": "18", "device": "0", "precision": "fp16", "opt_level": "0"}
  },
  "YOLO11-DET": {
    "source_suffixes": [".pt", ".pth"],
    "options": {"precision": ["fp16", "fp32"], "batch_mode": ["dynamic", "static"], "size": {"1280x1280": {"width": 1280, "height": 1280}, "640x640": {"width": 640, "height": 640}, "320x320": {"width": 320, "height": 320}, "1280x736": {"width": 1280, "height": 736}, "640x384": {"width": 640, "height": 384}, "320x192": {"width": 320, "height": 192}}, "opt_level": [0, 1, 2, 3, 4, 5]},
    "export_onnx": {"name": "null", "size": {"width": 640, "height": 640}, "opset": "18", "batch_size": "null", "batch_mode": "dynamic", "simplify": "false", "max_det": "30", "conf": "0.25", "iou": "0.45"},
    "export_trt": {"name": "null", "batch_size": "18", "device": "0", "precision": "fp16", "opt_level": "3"}
  },
  "YOLO11-SEG": {
    "source_suffixes": [".pt", ".pth"],
    "options": {"precision": ["fp16", "fp32"], "batch_mode": ["dynamic", "static"], "size": {"1280x1280": {"width": 1280, "height": 1280}, "640x640": {"width": 640, "height": 640}, "320x320": {"width": 320, "height": 320}, "1280x736": {"width": 1280, "height": 736}, "640x384": {"width": 640, "height": 384}, "320x192": {"width": 320, "height": 192}}, "opt_level": [0, 1, 2, 3, 4, 5]},
    "export_onnx": {"name": "null", "size": {"width": 640, "height": 640}, "opset": "18", "batch_size": "null", "batch_mode": "dynamic", "simplify": "false", "max_det": "30", "conf": "0.25", "iou": "0.45"},
    "export_trt": {"name": "null", "batch_size": "18", "device": "0", "precision": "fp16", "opt_level": "3"}
  },
  "YOLO26-DET": {
    "source_suffixes": [".pt", ".pth"],
    "options": {"precision": ["fp16", "fp32"], "batch_mode": ["dynamic", "static"], "size": {"1280x1280": {"width": 1280, "height": 1280}, "640x640": {"width": 640, "height": 640}, "320x320": {"width": 320, "height": 320}, "1280x736": {"width": 1280, "height": 736}, "640x384": {"width": 640, "height": 384}, "320x192": {"width": 320, "height": 192}}, "opt_level": [0, 1, 2, 3, 4, 5]},
    "export_onnx": {"name": "null", "size": {"width": 640, "height": 640}, "opset": "18", "batch_size": "null", "batch_mode": "dynamic", "simplify": "false", "max_det": "30", "conf": "0.25", "iou": "unavailable"},
    "export_trt": {"name": "null", "batch_size": "18", "device": "0", "precision": "fp16", "opt_level": "3"}
  },
  "YOLO26-SEG": {
    "source_suffixes": [".pt", ".pth"],
    "options": {"precision": ["fp16", "fp32"], "batch_mode": ["dynamic", "static"], "size": {"1280x1280": {"width": 1280, "height": 1280}, "640x640": {"width": 640, "height": 640}, "320x320": {"width": 320, "height": 320}, "1280x736": {"width": 1280, "height": 736}, "640x384": {"width": 640, "height": 384}, "320x192": {"width": 320, "height": 192}}, "opt_level": [0, 1, 2, 3, 4, 5]},
    "export_onnx": {"name": "null", "size": {"width": 640, "height": 640}, "opset": "18", "batch_size": "null", "batch_mode": "dynamic", "simplify": "false", "max_det": "30", "conf": "0.25", "iou": "unavailable"},
    "export_trt": {"name": "null", "batch_size": "18", "device": "0", "precision": "fp16", "opt_level": "3"}
  },
  "YOLO26-POSE": {
    "source_suffixes": [".pt", ".pth"],
    "options": {"precision": ["fp16", "fp32"], "batch_mode": ["dynamic", "static"], "size": {"1280x1280": {"width": 1280, "height": 1280}, "640x640": {"width": 640, "height": 640}, "320x320": {"width": 320, "height": 320}, "1280x736": {"width": 1280, "height": 736}, "640x384": {"width": 640, "height": 384}, "320x192": {"width": 320, "height": 192}}, "opt_level": [0, 1, 2, 3, 4, 5]},
    "export_onnx": {"name": "null", "size": {"width": 640, "height": 640}, "opset": "18", "batch_size": "null", "batch_mode": "dynamic", "simplify": "false", "max_det": "30", "conf": "0.25", "iou": "unavailable"},
    "export_trt": {"name": "null", "batch_size": "18", "device": "0", "precision": "fp16", "opt_level": "3"}
  },
  "STGCNPP": {
    "source_suffixes": [".zip"],
    "options": {"precision": ["fp16", "fp32"], "batch_mode": ["dynamic", "static"], "size": "unavailable", "opt_level": [0, 1, 2, 3, 4, 5]},
    "export_onnx": {"name": "null", "size": "unavailable", "opset": "18", "batch_size": "null", "batch_mode": "dynamic", "simplify": "false", "max_det": "unavailable", "conf": "unavailable", "iou": "unavailable"},
    "export_trt": {"name": "null", "batch_size": "64", "device": "0", "precision": "fp16", "opt_level": "null"}
  },
  "RTMPOSE": {
    "source_suffixes": [".onnx"],
    "options": {"precision": ["fp16", "fp32"], "batch_mode": ["dynamic", "static"], "size": "unavailable", "opt_level": [0, 1, 2, 3, 4, 5]},
    "export_onnx": {"name": "null", "size": "unavailable", "opset": "18", "batch_size": "null", "batch_mode": "dynamic", "simplify": "false", "max_det": "unavailable", "conf": "unavailable", "iou": "unavailable"},
    "export_trt": {"name": "null", "batch_size": "64", "device": "0", "precision": "fp16", "opt_level": "null"}
  }
})";

inline Json::Value recipeValue() {
  Json::Value recipes;
  Json::Reader().parse(RECIPE_TEXT, recipes);
  return recipes;
}

inline const Json::Value RECIPES = recipeValue();

// query
inline const char* QUERY_SEARCH = "search";
inline const char* QUERY_PAGE = "page";
inline const char* QUERY_PAGE_SIZE = "page_size";
inline const char* QUERY_COLUMNS = "columns";
inline const std::vector<const char*> MAP_COLUMNS{KEY_NAME};
inline const int DEFAULT_PAGE = 1;
inline const int DEFAULT_PAGE_SIZE = 20;

// messages
inline const char* MSG_LIST_OK = "model_list_ok";
inline const char* MSG_LIST_ERROR = "model_list_error";
inline const char* MSG_MAP_OK = "model_map_ok";
inline const char* MSG_MAP_ERROR = "model_map_error";
inline const char* MSG_TYPES_OK = "model_types_ok";
inline const char* MSG_TYPES_ERROR = "model_types_error";
inline const char* MSG_CREATE_OK = "model_create_ok";
inline const char* MSG_CREATE_ERROR = "model_create_error";
inline const char* MSG_GET_OK = "model_get_ok";
inline const char* MSG_GET_ERROR = "model_get_error";
inline const char* MSG_UPDATE_OK = "model_update_ok";
inline const char* MSG_UPDATE_ERROR = "model_update_error";
inline const char* MSG_REMOVE_OK = "model_remove_ok";
inline const char* MSG_REMOVE_ERROR = "model_remove_error";
inline const char* MSG_IMPORT_OK = "model_import_ok";
inline const char* MSG_IMPORT_ERROR = "model_import_error";
inline const char* MSG_UPLOAD_OK = "model_upload_ok";
inline const char* MSG_UPLOAD_ERROR = "model_upload_error";
inline const char* MSG_BUILD_OK = "model_build_ok";
inline const char* MSG_BUILD_ERROR = "model_build_error";
inline const char* MSG_STATUS_OK = "model_status_ok";
inline const char* MSG_STATUS_ERROR = "model_status_error";

}
