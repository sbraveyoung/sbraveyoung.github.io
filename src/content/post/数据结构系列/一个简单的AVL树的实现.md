---
title: 一个简单的AVL树的实现
author: sbraveyoung
id: edbc2f2d
url: /post/e660f1d5/edbc2f2d
create_time: "2016-07-29 15:28:52"
updated_time: "2026-06-08 23:20:49"
description: "针对二叉搜索树退化问题，详解平衡因子与四种旋转操作，并给出 C++ 版本的 AVL 树完整实现。"
category: ""
tags:
  - 数据结构
  - 树
  - C++
draft: false
publish: true
hidden: false
private: false
pin: false
ai: false
cover: ""
---

上一篇文章实现了一个最简单的二叉搜索树，里面有两个成员函数：插入和中序遍历。我觉得，插入应该算是 BSTree 中最核心的一个函数了。 

二叉搜索树虽然是一颗排序树，但当数据的插入顺序基本逆序时，BSTree 就退化为一个很近似链表的结构。而链表中查找的时间复杂度为 O(n)，显然这失去了二叉搜索树 O(lg N) 的优势。 

因此我们可以对 BSTree 进行改进，使之成为一个平衡的二叉搜索树，即 AVL 树。

AVL 树的特点是：

* 左子树和右子树的高度之差不超过 1；
* 左子树和右子树都是 AVL 树；

当我们插入一个数，使得 AVL 树不满足以上条件时，需要对其进行旋转。具体可见如下代码：

```C
#pragma once

#include<iostream>
using namespace std;

namespace NonRecursion
{
    template<typename K,typename V>
        struct AVLTreeNode{
            K _key;
            V _value;
            AVLTreeNode<K,V>* _parent;
            AVLTreeNode<K,V>* _left;
            AVLTreeNode<K,V>* _right;
            int _bf;
            AVLTreeNode(const K& key,const V& value)
                :_key(key),_value(value),_parent(NULL),_left(NULL),_right(NULL),_bf(0)
            {}
        };

    template<typename K,typename V>
    class AVLTree{
        typedef AVLTreeNode<K,V> Node;

    public:
        AVLTree()
            :_root(NULL)
        {}

        ~AVLTree()
        {
            _erase(_root);
        }

        bool Insert(const K& key,const V& value)
        {
            //1.空树
            //2.查找位置
            //3.插入节点
            //4.更新平衡因子，调整树
            //5.如果进行了旋转调整，则将parent进行重新连接
            if(_root==NULL)
            {
                _root=new Node(key,value);
                return true;
            }
            Node* parent=NULL;
            Node* cur=_root;
            //插入节点
            while(cur!=NULL)
            {
                if(cur->_key<key)
                {
                    parent=cur;
                    cur=cur->_right;
                }
                else if(cur->_key>key)
                {
                    parent=cur;
                    cur=cur->_left;
                }
                else
                    return false;
            }
            cur=new Node(key,value);
            if(parent->_key<key)
                parent->_right=cur;
            else
                parent->_left=cur;
            cur->_parent=parent;

            //调节平衡因子
            while(parent!=NULL)
            {
                if(cur==parent->_left)
                    parent->_bf--;
                else
                    parent->_bf++;

                /* parent->_bf==0:break;
                 * parent->_bf==1/-1:continue go up;
                 * parent->_bf==2/-2:rotate;
                 */
                if(parent->_bf==0)
                    break;
                else if(parent->_bf==1 || parent->_bf==-1)
                {
                    cur=parent;
                    parent=parent->_parent;
                }
                else //parent->_bf==2/-2
                {
                    if(parent->_bf==2)
                    {
                        if(cur->_bf==1)
                            _RotateL(parent);
                        else
                            _RotateRL(parent);
                    }
                    else
                    {
                        if(cur->_bf==-1)
                            _RotateR(parent);
                        else
                            _RotateLR(parent);
                    }
                    break;
                }
            }
            return true;
        }

        Node* Find(const K& key)
        {
            Node* cur=_root;
            while(cur!=NULL)
            {
                if(cur->_key==key)
                    return cur;
                else if(cur->key>key)
                    cur=cur->_left;
                else
                    cur=cur->_right;
            }
            return NULL;
        }

        void InOrder()
        {
            _InOrder(_root);
            cout<<endl;
        }

        bool IsBalance()
        {
            int depth=0;
            return _IsBalance(_root,depth);
        }

        bool Remove(const K& key);

    protected:
        bool _IsBalance(Node* root,int& depth)
        {
            if(root==NULL)
            {
                depth=0;
                return true;
            }
            int left,right;
            if(_IsBalance(root->_left,left) && _IsBalance(root->_right,right))
            {
                depth=left>right?left+1:right+1;
                if(root->_bf==right-left)
                    return true;
                else
                    return false;
            }
            return false;
        }

        void _InOrder(Node* root)
        {
            if(root==NULL)
                return;
            _InOrder(root->_left);
            cout<<root->_key<<" ";
            _InOrder(root->_right);
        }

        void _RotateL(Node* root)
        {
            if(root==NULL)
                return;
            Node* parent=root;
            Node* subR=parent->_right;
            Node* subRL=subR->_left;
            parent->_right=subRL;
            if(subRL!=NULL)
                subRL->_parent=parent;
            Node* ppNode=parent->_parent;
            subR->_left=parent;
            parent->_parent=subR;
            if(ppNode!=NULL)
            {
                if(ppNode->_left==parent)
                    ppNode->_left=subR;
                else
                    ppNode->_right=subR;
            }
            else
            {
                _root=subR;
            }
            subR->_parent=ppNode;
            parent->_bf = subR->_bf = 0;
            //parent->_bf--;
            //subR->_bf--;
        }

        void _RotateR(Node* root)
        {
            if(root==NULL)
                return;
            Node* parent=root;
            Node* subL=parent->_left;
            Node* subLR=subL->_right;
            parent->_left=subLR;
            if(subLR!=NULL)
                subLR->_parent=parent;
            Node* ppNode=parent->_parent;
            subL->_right=parent;
            parent->_parent=subL;
            if(ppNode!=NULL)
            {
                if(ppNode->_left==parent)
                    ppNode->_left=subL;
                else
                    ppNode->_right=subL;
            }
            else
            {
                _root=subL;
            }
            subL->_parent=ppNode;
            parent->_bf = subL->_bf = 0;
            //parent->_bf++;
            //subL->_bf++;
        }

        void _RotateRL(Node* root)
        {
            if(root==NULL)
                return;
            Node* parent=root;
            Node* subR=parent->_right;
            Node* subRL=NULL;
            if(subR!=NULL)
                subRL=subR->_left;
            _RotateR(subR);
            _RotateL(parent);
        }

        void _RotateLR(Node* root)
        {
            if(root==NULL)
                return;
            Node* parent=root;
            Node* subL=parent->_left;
            _RotateL(subL);
            _RotateR(parent);
        }

        void _erase(Node* root)
        {
            if(root==NULL)
                return;
            _erase(root->_left);
            _erase(root->_right);
            delete root;
        }

    private:
        Node* _root;
    };
}
```

如果你有任何想法或是可以改进的地方，欢迎和我交流！

完整代码及测试用例在 github 上：[点我前往](https://github.com/SmartBrave/DataStruct/tree/master/AVL)
)
