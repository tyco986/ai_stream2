#pragma once

#include <condition_variable>
#include <functional>
#include <future>
#include <mutex>
#include <queue>
#include <thread>
#include <vector>

class ThreadPool {
public:
    explicit ThreadPool(int size);
    ThreadPool(const ThreadPool&) = delete;
    ThreadPool& operator=(const ThreadPool&) = delete;
    ~ThreadPool();

    std::future<void> submit(std::function<void()> work);

private:
    void worker();

    bool stopped = false;
    std::mutex mutex;
    std::condition_variable cv;
    std::queue<std::packaged_task<void()>> tasks;
    std::vector<std::thread> workers;
};
