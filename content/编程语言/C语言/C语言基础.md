---
tags:
  - 主题/编程
  - 技术/C
  - 笔记/提纲
status: 待补充
---

> [!info] 知识关联
> - 导航入口：[[index|首页]]——在“编程与系统基础”中定位 C 语言学习提纲。
> - 待补充：目前列有顺序结构、选择结构两个标题，语法说明与练习尚待补充。

# 顺序结构




# 选择结构



# 数组


## 冒泡排序

### 升序
* 例题
* ![[Pasted image 20261126214223.png]]

* 解题：
```
#include "stdio.h"
int main()
{
    int i,j,t;
    int arr[10];
    for(i=0;i<10;i++){
        scanf("%d",&arr[i]);
        }
    
    int a=0;
    for(i=0;i<9;i++){
        for(j=0;j<9-i;j++){
            if(arr[j]>arr[j+1]){
               t=arr[j];
               arr[j]=arr[j+1];
               arr[j+1]=t;
                
               a=1;
            }
        }
        if(a==0){
       break;}
    }
    
    
    for(i=0;i<10;i++){
        if(i>0){
        printf(" ");
        }
        printf("%d",arr[i]);
    }
    printf("\n");
    
        
}


```

* 如何理解内层循环每轮比较次数？
结合图：

![[Pasted image 20261207234419.png]]

![[Pasted image 20261207234321.png]]

### 降序

* 降序只需要修改一个if的判断条件：

![[Pasted image 20261207234537.png]]

**将题目中的冒泡排序抽象成一个通用模板：**

```
for(i = 0; i < n - 1; i++)
{
    for(j = 0; j < n - 1 - i; j++)
    {
        if(a[j] > a[j + 1])
        {
            temp = a[j];
            a[j] = a[j + 1];
            a[j + 1] = temp;
        }
    }
}
```



## 杨辉三角

**计算公式**

![[Pasted image 20261126214740.png]]

* **例题**
![[Pasted image 20261207231300.png]]

* 解题：
```
#include <stdio.h>

int main()
{
    int number;
    int a[100][100];
    int i, j;

    scanf("%d", &number);

    // 计算杨辉三角
    for(i = 0; i < number; i++)
    {
        for(j = 0; j <= i; j++)
        {
            // 判断是否为边界元素
            if(j == 0 || j == i)
            {
                a[i][j] = 1;
            }
            else
            {
                a[i][j] = a[i-1][j-1] + a[i-1][j];
            }
        }
    }

    // 输出指定行
    for(j = 0; j < number; j++)
    {
        printf("%5d", a[number-1][j]);
    }

    return 0;
}
```

![[Pasted image 20261207232306.png]]





# 函数


## **进制转换**

* **计算方法**
### 十进制转化为其他进制

用十进制数除以对应要转化的进制数，用前一次的商继续除以对应的要转化的进制数，从后往前取每一次的余数。

* 例：

![[Pasted image 20261211230129.png]]

计算八进制时同理。

* **用c语言体现**
例如：将十进制的13转化为二进制。
方法一：数组+循环
```
#include <stdio.h>

int main()
{
    int n = 13;
    int a[32];
    int i = 0, j;

    do
    {
        a[i] = n % 2;
        n = n / 2;
        i++;
    } while (n > 0);

    for (j = i - 1; j >= 0; j--)
    {
        printf("%d", a[j]);
    }

    return 0;
}
```

这里需要理解：
```
a[i] = n % 2;  // 将余数存入数组
n = n / 2;     // 将商赋值给n
i++;           // 移动数组下标
```

方法二：递归法

```
void dectibin(int n)
{
    if (n >= 2)
    {
        dectibin(n / 2);
    }

    printf("%d", n % 2);
}
```

八进制同理。

十六进制略有不同：
```
#include <stdio.h>

int main()
{
    int n = 175;
    int a[32];
    int i = 0, j;

    do
    {
        a[i] = n % 16;
        n = n / 16;
        i++;
    } while (n > 0);

    for (j = i - 1; j >= 0; j--)
    {
        if (a[j] < 10)
        {
            printf("%d", a[j]);
        }
        else
        {
            printf("%c", 'A' + a[j] - 10);
        }
    }

    return 0;
}
```































# 指针

* 取地址操作符：&

* 指针变量

例：
```
p=&a;
```
a的地址给了P，P为指针变量，用于存放地址。

* 指针类型
```
int* p=&a;
```
这里Int*    其中int说明p所指向的对象（a）的类型是整形，*  表示P是一个指针变量。


```
int main()
{
    int a=100;
    int* p=&a;
    
    printf("%d\n",*p);
    
    return 0;
}
```
![[Pasted image 20261208165224.png]]

* 指针变量的大小
![[Pasted image 20261208165521.png]]

==🟠！==32/64位机器上，地址是32/64个bit位，需要4/8个字节，指针变量的大小是4/8个字节。
（一个字节=8个bit位）