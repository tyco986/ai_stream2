#include "thread_pool/thread_pool.hpp"

ThreadPool::ThreadPool(int size) {
    for (int i = 0; i < size; ++i) {
        workers.emplace_back(&ThreadPool::worker, this);
    }
}

ThreadPool::~ThreadPool() {
    {
        std::lock_guard<std::mutex> lock(mutex);
        stopped = true;
    }
    cv.notify_all();
    for (auto& item : workers) {
        item.join();
    }
}

std::future<void> ThreadPool::submit(std::function<void()> work) {
    std::packaged_task<void()> task(std::move(work));
    std::future<void> result = task.get_future();
    {
        std::lock_guard<std::mutex> lock(mutex);
        tasks.push(std::move(task));
    }
    cv.notify_one();
    return result;
}

void ThreadPool::worker() {
    while (true) {
        std::packaged_task<void()> task;
        {
            std::unique_lock<std::mutex> lock(mutex);
            cv.wait(lock, [this] { return stopped || !tasks.empty(); });
            if (stopped && tasks.empty()) {
                break;
            }
            task = std::move(tasks.front());
            tasks.pop();
        }
        task();
    }
}
