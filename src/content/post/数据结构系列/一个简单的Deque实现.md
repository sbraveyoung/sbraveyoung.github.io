---
title: 一个简单的Deque实现
author: sbraveyoung
id: cfbbceb1
url: /post/e660f1d5/cfbbceb1
create_time: "2016-07-26 13:25:44"
updated_time: "2026-06-08 23:20:49"
description: "基于链表实现 C++ 简易双端队列（Deque），支持头尾高效插入与弹出操作。"
category: ""
tags:
  - 数据结构
  - C++
draft: false
publish: true
hidden: false
private: false
pin: false
ai: false
cover: ""
---

一个双向队列,底层使用 list 实现，因为 list 在 push\_back，push\_front，pop\_back，pop\_front 这些函数中效率较高。

```C
#ifndef _DEQUE_
#define _DEQUE_

#include<iostream>
#include"../List/MyList.h"

template<typename T>
class Deque{
public:
    Deque():mylist()
    {}

    Deque(const Deque<T>& dq)
    {
        this->mylist=dq.mylist;
    }

    Deque& operator=(const Deque<T>& dq)
    {
        this->mylist=dq.mylist;
    }

    ~Deque()
    {}

    size_t size()
    {
        return mylist.size();
    }

    bool empty()
    {
        return mylist.empty();
    }

    const T& front()
    {
        return mylist.begin()->data;
    }

    void push_back(const T& t)
    {
        mylist.push_back(t);
    }

    void push_front(const T& t)
    {
        mylist.push_front(t);
    }

    void pop_back()
    {
        mylist.pop_back();
    }

    void pop_front()
    {
        mylist.pop_front();
    }

private:
    List<T> mylist;
};

#endif
```

如果你有任何想法或是可以改进的地方，欢迎和我交流！

完整代码及测试用例在 github 上：[点我前往](https://github.com/SmartBrave/DataStruct/tree/master/Deque)
)
