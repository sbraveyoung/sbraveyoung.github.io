---
title: 一个简单的Stack实现
author: sbraveyoung
id: 40ad7b78
url: /post/e660f1d5/40ad7b78
create_time: "2016-07-26 13:21:49"
updated_time: "2026-06-08 23:20:49"
description: "基于底层序列容器实现 C++ 简易栈（Stack）适配器，梳理后进先出结构的核心接口。"
category: ""
tags:
  - 数据结构
  - 栈
  - C++
draft: false
publish: true
hidden: false
private: false
pin: false
ai: false
cover: ""
---

stack 的特性不用多说了吧，先进后出。底层可以用 vector 或 list 实现。

```C++
#ifndef _STACK_
#define _STACK_

#include<iostream>
#include"../List/MyList.h"
using namespace std;

class StackIsEmpty{};

template<typename T>
class MyStack{
public:
    MyStack():mylist()
    {}

    ~MyStack()
    {}

    MyStack(const MyStack<T>& mystack)
    {
        mylist=mystack.mylist;
    }

    MyStack<T>& operator=(const MyStack<T>& mystack)
    {
        mylist=mystack.mylist;
    }

    void push(const T& t)
    {
        mylist.push_back(t);
    }

    void pop()throw (StackIsEmpty)
    {
        try
        {
            mylist.pop_back();
        }
        catch(ListIsEmpty&)
        {
            throw StackIsEmpty();
        }
    }

    T top()
    {
        return mylist.end()->data;
    }

    bool empty()
    {
        return mylist.empty();
    }

    size_t size()
    {
        return mylist.size();
    }

private:
    List<T> mylist;
};

#endif
```

如果你有任何想法或是可以改进的地方，欢迎和我交流！

完整代码及测试用例在 github 上：[点我前往](https://github.com/SmartBrave/DataStruct/tree/master/Stack)
)
