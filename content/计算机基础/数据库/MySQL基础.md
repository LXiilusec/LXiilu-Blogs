---
tags:
  - 主题/数据库
  - 技术/MySQL
  - 笔记/基础
---

> [!info] 知识关联
> - 导航入口：[[index|首页]]——在数据库分类和“从架构定位数据库”路线中查找本篇。
> - 复习归纳：[[web浅知|Web 架构浅知]]——该篇把数据库、API 和 Web 服务器放在同一架构中，可用来定位本篇 SQL 与数据库通信发生在哪个组件。


# 前置

## Mysql概述

* 数据库相关概念
1.数据库：储存数据的仓库
2.数据库管理系统：操纵和管理数据库的大型软件，例如Mysql
3.SQL：操作关系型数据库的编程语言。

* 常见的关系型数据库管理系统：Oracle  mysql....

* mysql协议：对数据库与客户端之间的对话顺序与格式的规定。由数据库发起。
![[Pasted image 20261106132942.png|450]]

## SQL

### 通用语法：

1.SQL语句可以单行或者多行书写，以分号结尾
2.SQL语句可以使用空格或缩进来增强可读性。
3.Mysql数据库的SQL语句不区分大小写
4.注释：
* 单行注释：“--注释内容”或者写成“#注释内容”
* 多行注释：”/*注释内容*/“

### 分类

* DDL--数据定义语言，用来定义数据库对象（数据库，表，字段）
* DNK--数据操作语言，用来对数据库表中的数据进行删改
* DQL--数据查询语言，用来查询数据库中表的记录
* DCL--数据库控制语言，用来创建数据库用户，控制数据库访问权限


### Navicat简介
https://chatgpt.com/share/6b14f487-adb0-83ee-a037-391aaa358edb


### DDL语言
#### 数据库操作
* 查询：
查询所有数据库：SHOW DATABASES;
查询当前数据库：SELECT DATABASE();
* 练习![[Pasted image 20261205193110.png]]
* 创建：
CREATE DATABASE【IF NOT EXISTS】数据库名称【DEFAULT CHARDET字符集】【COLLATE排序规则】；

注：【】不是要写进命令里的，只是表示括号内的内容可以替换。

![[Pasted image 20261206135517.png]]
（主包BB：忽略主包写错的那两次...）

* 删除
DROP DATABASE 数据库名称；
![[Pasted image 20261206140256.png]]


* 使用
use 数据库名称；
![[Pasted image 20261206140710.png]]



---


#### 表的操作

##### 查询
* 查询当前数据库所有表
show tables;
![[Pasted image 20261206141252.png]]

* 查询表结构
desc 表名称；
![[Pasted image 20261206161540.png]]
(这是主包下面创建完表后补的)

* 查询指定表的建表语句
show create table 表名称；
![[Pasted image 20261206161758.png]]
（主包BB:忽略主包输入三次语法错误）

* 全列查询
select  * from  表名称；
![[Pasted image 20261206175742.png]]

* 指定列查询
select 列名称，列名称...from 表名称；
![[Pasted image 20261206180039.png]]

* 查询字段为表达式
先准备一张表格：
![[Pasted image 20261206193548.png]]
1.
select 列1，列2，列3+列4 from 表名称；
![[Pasted image 20261206193524.png]]
2.
select 列1，列2，列3+数字 from 表名称；
![[Pasted image 20261206193647.png]]

* 为查询结果指定命名（as）
look at this one:
![[Pasted image 20261206194257.png]]

select  列1，列2+列3  as  '别名' from 表名称；
![[Pasted image 20261206194548.png]]
【注】as 可以省略，别名可以不加单引号，但是别名中有空格时必须加单引号。

* 结果去重查询

![[Pasted image 20261206195337.png]]

select distinct 列 from 表名称；
![[Pasted image 20261206195557.png]]

###### where

**基本语法结构**
```
SELECT 字段名
FROM 表名
WHERE 条件表达式;
```

**比较运算符**

![[Pasted image 20261206202317.png]]

例：![[Pasted image 20261206202637.png]]

**逻辑运算符**
![[Pasted image 20261206202743.png]]

1.and  所有条件都要成立
例：
![[Pasted image 20261206203204.png]]

2.or  至少有一个条件成立
例：
![[Pasted image 20261206203545.png]]

3.not   对条件取反
例：
![[Pasted image 20261206204758.png]]

**between:范围查询**
例如：查找数学成绩在90到100之间的人：
```
SELECT *
FROM user
WHERE math BETWEEN 90 AND 100;
```
![[Pasted image 20261206205629.png]]

**IN：多个指定值的查询**
例如：查询数学成绩为76  87  89的人，可以写：
```
SELECT *
FROM user
WHERE math in (76,87,89);
```
![[Pasted image 20261206210222.png]]

**LIKE模糊查询**
如果我想查询一个人，但我并不知道他完整的名字，这是就要用到LIKE

* LIKE有两个非常重要的通配符：

![[Pasted image 20261215183420.png]]

* 常见的模糊查询写法：

![[Pasted image 20261215183514.png]]

例如：我想查询一个姓张的同学。
```
SELECT *
FROM user
WHERE name LIKE '张%';
```

![[Pasted image 20261215184323.png]]

**IS NULL：空值查询**
* 注：之前表格里出现的NULL代表数据缺失，位置或者尚未填写。

例如：查询MATH栏为空值的数据
```
SELECT * FROM user WHERE math IS NULL;
```
![[Pasted image 20261215184936.png]]

查询已经录入数学成绩的学生：

![[Pasted image 20261215185057.png]]


---


**ORDER  BY排序**

* 基本语法：
```
SELECT 字段名
FROM 表名
ORDER BY 排序字段 排序方式;
```

* 两种排序方式：

![[Pasted image 20261215185704.png]]

==🟡注：如果并不指定排序方式，Mysql默认使用ASC升序排序==

1.单字段排序

例如：按照数学成绩排序
```
SELECT * FROM user
ORDER BY math ASC;
```
![[Pasted image 20261215190404.png]]

2.多字段排序

```
SELECT * FROM user
ORDER BY math DESC, chinese DESC;
```

它的排序逻辑是：

![[Pasted image 20261215190614.png]]

或者也可以有不同的排序方式：
```
SELECT * FROM user
ORDER BY math DESC, chinese ASC;
```
表示数学成绩降序排列，数学成绩相同时，语文成绩升序排列。

**WHERE 和ORDER BY 的结合使用**
例如：查询数学成绩在 90～100 分之间的学生，并按照数学成绩从高到低排序。
```
SELECT * FROM user
WHERE math BETWEEN 90 AND 100
ORDER BY math DESC;
```

执行逻辑:

![[Pasted image 20261215190917.png]]

补充：

![[Pasted image 20261215191048.png]]







---


##### 创建
* 创建表
create table 表名称；(
   字段1 字段类型,
   字段2 字段类型,
   字段3 字段类型,
   ....
   字段n 字段类型
)；
![[Pasted image 20261206161349.png]]
![[Pasted image 20261206161457.png]]



---


##### 修改

###### alter

* 添加字段
alter table 表名称 add 字段名称 类型（长度） comment；
![[Pasted image 20261206162427.png]]

* 修改数据类型
alter table 表名称 modify 字段名称 新数据类型（长度）；
![[Pasted image 20261206163053.png]]

* 修改字段名称和字段类型
alter table 表名称 change 旧字段名称 新字段名称  类型（长度） comment；
![[Pasted image 20261206163445.png]]

* 删除字段
alter table 表名称 drop 字段名称；
![[Pasted image 20261206163721.png]]

* 修改表名称
alter table 表名称 rename to 新表名；
![[Pasted image 20261206164042.png]]

###### insert

* 单行数据指定列插入
insert into 表名称（列名，列名.....） values(值，值，....)；
【注】若是全列插入就不需要指定列名了
![[Pasted image 20261206172222.png]]

* 多行数据指定列插入
insert into 表名 （列，列..） values(值，值..)（值，值，...)；
![[Pasted image 20261206175503.png]]


###### update





---


##### 删除

*  删除表
drop table 【if exists】表名称；
![[Pasted image 20261206164951.png]]

* 删除指定表，并重新创建该表
truncate table 表名；
![[Pasted image 20261206164924.png]]




（主包BB: 主包写不动了，主包的脑细胞已经损失过半了【哭】）
# 









