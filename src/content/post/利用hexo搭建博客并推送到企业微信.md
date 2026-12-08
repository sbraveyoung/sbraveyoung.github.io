---
title: 利用 hexo 搭建博客并推送到企业微信
author: sbraveyoung
id: d41b9572
url: /post/d41b9572
create_time: "2017-08-21 11:35:43"
updated_time: "2026-06-08 23:20:49"
description: "记录使用 Hexo 搭建团队内部技术博客并打通企业微信自动推送的完整架构与部署实践。"
category: ""
tags:
  - 博客
  - Hexo
  - 工程实践
draft: false
publish: true
hidden: false
private: false
pin: false
ai: false
cover: ""
---

欢迎访问，这是在我司内部搭建使用的一个博客系统。实现流程图如下：

```
               push                        webhooks
Server(Hexo)---------->repository(github)------------>tools--->企业微信
    ^                                                            |
    |                                                            |
    |       read                            send msg             |
    +---------------------people<--------------------------------+
```

## 采用这个架构主要有以下这些考虑:

* hexo 是一个轻量级的静态博客框架，利用 Node.js 带来的超快生成速度，可以让上百个页面在几秒内完成渲染；
* hexo 原生支持 [Markdown](https://github.github.com/gfm/)的所有功能；
* 新建文章一键部署；
* 丰富的插件和主题支持；
* 博客的核心是文章，不容有失。因此采用 gitlab 进行托管；
* 接入企业微信。发表一篇新文章时会自动推送；
* ...

## 博客搭建流程

* [安装 hexo](https://hexo.io/zh-cn/docs/),需提前安装好 Node.js 和 git
* 建站。执行以下命令:

```shell
$ hexo init <folder>
$ cd <folder>
$ npm install
```
* 安装插件

``` shell
$ npm install hexo-generator-feed --save
$ npm install hexo-abbrlink --save  #固定链接
$ npm install hexo-generator-sitemap --save  #SEO优化
$ npm install hexo-math --save  #支持LaTeX语法
$ npm install hexo-deployer-rsync --save  #支持部署到vps上
```
<!--hexo 支持emoji:https://https://ppxu.me/2015/12/24/enable-emoji-in-hexo/  -->

* 修改默认配置文件(`<folder>/_config.yml`)，需要修改部分如下。其他配置文件参见[这里](https://hexo.io/zh-cn/docs/configuration.html),可根据需要修改。

``` yaml
title: your title
language: zh-Hans
permalink: post/:abbrlink/
plugin:
- hexo-generator-feed
deploy:
- type: git
  repository: git@github.com:SmartBrave/SmartBrave.github.io.git
  branch: master
- type: rsync
  host: <主机地址>
  user: <用户名>
  root: <需要放置博客的根目录>
  port: <端口>
  delete: [true|false]  #是否删除主机上的旧目录
  verbose: [true|false]  #显示调试信息
  ignore_errors: [true|false]  #忽略错误
abbrlink:
  alg: crc32
  rep: hex
math:
  engine: 'mathjax'
  mathjax:
    src: custom_mathjaxsource
    config:
      # MathJax config
    katex:
      css: custom_csssource
      js: custom_jssource
      config:
        # KaTeX config
```

* 可根据需要安装自己喜欢的[主题](https://hexo.io/themes/)。若文章中用到 LaTeX 公式，需在主题配置文件中将 mathjax 下的 enable 和 per_page 改为`true`，并在文章头部添加`mathjax: true`。
* 下载 tools 并编译（请参考 README）

```shell
$ git clone https://github.com/SmartBrave/blog_tools.git ~/blog_tools
$ cd ~/blog_tools
$ go build
```

* 部署

```shell
$ cd ~ && nohup ~/blog_tools >/dev/null 2>&1 &
$ cd <folder> && nohup hexo server >/dev/null 2>&1 &
```

* 在 gitlab 仓库中将 webhooks 配置成 tools 所监听的地址

<!--
9. 如果要使用自己的域名访问，请在域名控制台添加一条 CNAME 记录，指向 <user>.github.io，并在`<folder>/source`目录下创建 CNAME 文件，输入域名即可。
-->

\*\*以上3步，可以直接在 docker 上获取我配置好的镜像\*\*

```shell
$ docker pull smartbrave/docker-hexo
```

配置完成后，使用下面的命令运行

```shell
$ docker run -d -v /www/blog/source/_post/_config.yml:/www/blog/_config.yml:rw -v /www/blog/source/_posts/source:/www/blog/source:rw -v /www/blog/source/_posts/themes:/www/blog/themes:rw -p 4001:4000 --privileged=true docker.io/smartbrave/docker-hexo bash -c 'cd /www/blog && hexo server'
```

## 写作流程

### 1. 写博客

 1. 登录到服务器，在文章存放目录下(`<folder>/source/_post`）新建一个 md 文件，命名为`文章名.md`；
 2. 或者使用 `hexo new article` 新建文章，然后编辑；
 3. 编辑文章，完成后保存退出。文章中图片资源可存放在 `/www/blog/source/images/` 文件夹下，通过 `/images/xxx.jpg` 引用(或通过图床引用，在此不表)；

### 2. 部署到 github

 1. 在博客目录下执行:

```shell
$ hexo g -d
```

 若提示找不到 git，请执行：

 ```shell
 $ npm install hexo-deployer-git --save
 ```

## 可能遇到的问题

1. 若博客无法访问，请检查网络是否连通；没问题之后检查 server 是否被 kill，若被干掉了需要启动 server:

```shell
$ cd <folder>
$ nohup hexo server >/dev/null 2>&1 &
```

2. 同理，若无法推送到企业微信,有可能是 blog_tools 被 kill，启动即可；

###### [项目仓库](https://github.com/SmartBrave/blog_tools)