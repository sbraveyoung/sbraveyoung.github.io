---
title: KMP算法
author: sbraveyoung
id: 2da0528d
url: /post/cf4cc8e2/2da0528d
create_time: "2016-08-05 12:48:41"
updated_time: "2026-06-08 23:20:49"
description: "结合《算法导论》深入剖析 KMP 字符串匹配算法的核心思想、next 数组推导与代码实现。"
category: ""
tags:
  - 算法
  - 字符串
draft: false
publish: true
hidden: false
private: false
pin: false
ai: false
cover: ""
---

众所周知，KMP 算法的作用是匹配字符串，比如在一个文本编辑器中查找符合某一模式的所有字符等。 

就我认为，这个算法还是比较难的，反正我是看了好长时间都没懂，哈哈~ 

今天看了《算法导论》中关于该算法的部分，对求 next 数组部分不是特别理解，参考了网上的某些文章(地址已失效)，他这篇文章的分析确实不错，但代码部分有些缺陷，我已改正过来。

### 简要记录如下：

普通的暴力匹配算法是将模式串和文本串中的每一个可能的位置都进行逐个比较，假设文本串长度为 n，模式串长度为 m，那么它的时间复杂度就是 O(mn)。其缺点是如果模式串中有重复的字符，并没有很好地利用之前比较过的信息，导致做了一些不必要的比较操作。

而 KMP 算法则是有一个称之为 next 的数组，该数组记录了模式串中从开始到当前位置前一个的子串中可以匹配的最大前缀和后缀的长度。有点绕口是吧？来看一个例子：

假设我们有字符串`string str=“ABABABC"`，则 next 数组长度为`str.size()==7`。那么：

* next[0] 对应的『从开始到当前位置前一个的子串』为空，所以 next[0]=-1；
* next[1] 对应的『从开始到当前位置前一个的子串』为 "A"，其前缀和后缀均为空，所以next[1]=0；
* next[2] 对应的『从开始到当前位置前一个的子串』为 "AB"，它的前缀为 "A"，后缀为 "B"(空前缀和空后缀没有写出，下同)，没有相等的，所以 next[2]=0；
* next[3] 对应的『从开始到当前位置前一个的子串』为 "ABA"，前缀有 "A"，"AB"，后缀有 "BA"，"A"，它们中可以匹配的有 "A"，长度为 1，所以 next[3]=1；
* next[4] 对应的『从开始到当前位置前一个的子串』为 "ABAB"，前缀有 "A"，"AB"，"ABA"，后缀有 "BAB"，"AB"，"B"，匹配的有 "AB"，长度为2，所以 next[4]=2；
* next[5] 对应的『从开始到当前位置前一个的子串』为 "ABABA"，前缀有 "A","AB","ABA","ABAB"，后缀有 "BABA","ABA","BA","A"，匹配的有 "A" 和 "ABA"，最长的为 "ABA"，长度为 3，所以 next[5]=3；
* next[6] 对应的『从开始到当前位置前一个的子串』为 "ABABAB"，前缀有 "A","AB","ABA","ABAB","ABABA"，后缀有 "BABAB","ABAB","BAB","AB","B"，匹配的有 "AB","ABAB"，最长的一个为 "ABAB"，长度为 4，所以 next[6]=4；

而如何用代码求出 next 数组，我认为这是 KMP 算法的一个难点。具体如下。

```C
//暴力匹配
void NaiveStringMatcher(const string& text, const string& pattern)
{
    int n = text.size();
    int m = pattern.size();
    int i;
    int s;
    for (s = 0;s <= n - m;++s)
    {
        for (i = 0;i < m;++i)
        {
            if (text[s + i] != pattern[i])
                break;
        }
        if (i == m)
            cout << "Pattern occurs with shift " << s << endl;
    }
}

void CalcNext(vector<int>& next, const string& p)
{
    int length = p.size();
    next.resize(length);
    next[0] = -1;
    int k = -1, j = 0;
    while(j < length-1)
    {
        while (k >= 0 && p[j] != p[k])
            k = next[k];
        k++;
        j++;
        next[j] = k;
    }
}

void KMP(const string& text, const string& pattern)
{
    int tlen = text.size();
    int plen = pattern.size();
    vector<int> next;
    CalcNext(next, pattern);
    int i, j=0;
    for (i = 0;i < tlen;++i)
    {
        while (j > 0 && text[i] != pattern[j])
            j = next[j];
        if (text[i] == pattern[j])
            j++;
        if (j == plen)
        {
            cout << "Pattern occurs with shift " << i - plen + 1 << endl;
            j = next[j-1];
        }
    }
}
```
github地址在[这里](https://github.com/SmartBrave/DataStruct/blob/master/KMP/KMP.cpp)
