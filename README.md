# MN预约助手 · 网页版 + 套餐方案库

## V3.0.2 安装包下载（最新）

- [Windows x64 安装包（未签名）](https://github.com/MUSSOKINA/MNYYZS/releases/download/v3.0.2/MN-yuyuezhushou-v3.0.2.exe)
- [Android APK（Debug 签名测试包）](https://github.com/MUSSOKINA/MNYYZS/releases/download/v3.0.2/MN-yuyuezhushou-v3.0.2-debug.apk)
- [SHA256 校验文件](https://github.com/MUSSOKINA/MNYYZS/releases/download/v3.0.2/SHA256SUMS.txt)
- [查看 V3.0.2 Release 全部说明](https://github.com/MUSSOKINA/MNYYZS/releases/tag/v3.0.2)

> V3.0.2 修复：老用户默认方案自动迁移到「2627年双节联动」。Windows 未签名，Android 为 Debug 签名测试包。

## V3.0.1 安装包下载

- [Windows x64 安装包（未签名）](https://github.com/MUSSOKINA/MNYYZS/releases/download/v3.0.1/MN-yuyuezhushou-v3.0.1.exe)
- [Android APK（Debug 签名测试包）](https://github.com/MUSSOKINA/MNYYZS/releases/download/v3.0.1/MN-yuyuezhushou-v3.0.1-debug.apk)
- [SHA256 校验文件](https://github.com/MUSSOKINA/MNYYZS/releases/download/v3.0.1/SHA256SUMS.txt)
- [查看 V3.0.1 Release 全部说明](https://github.com/MUSSOKINA/MNYYZS/releases/tag/v3.0.1)

> V3.0.1 修复：结构化表单（【健康顾问】：XXX 格式）中销售（部门1）字段误取问题。

## V3.0 安装包下载

- [Windows x64 安装包（未签名）](https://github.com/MUSSOKINA/MNYYZS/releases/download/v3.0.0/MN-yuyuezhushou-v3.0.0.exe)
- [Android APK（Debug 签名测试包）](https://github.com/MUSSOKINA/MNYYZS/releases/download/v3.0.0/MN-yuyuezhushou-v3.0.0-debug.apk)
- [SHA256 校验文件](https://github.com/MUSSOKINA/MNYYZS/releases/download/v3.0.0/SHA256SUMS.txt)
- [查看 V3.0 Release 全部说明](https://github.com/MUSSOKINA/MNYYZS/releases/tag/v3.0.0)

## 网页版（PWA）

直接访问 **https://mussokina.github.io/MNYYZS/** 即可使用，手机/电脑浏览器均可，支持"添加到主屏幕"离线使用。

## 套餐方案库（packages/）

各地区同事可在此分享价格→套餐名称的映射方案，App 内「套餐映射 → 在线方案库」可一键导入。

### 目录结构
- `packages/index.json` — 方案索引（新增方案时必须登记）
- `packages/*.json` — 方案文件

### 方案文件格式
```json
{
  "name": "上海·2026女神节",
  "region": "上海",
  "updated": "2026-03-01",
  "mappings": [
    { "price": "158", "gender": "男", "married": "all", "name": "常规入职体检-男" },
    { "price": "380", "gender": "女", "married": "已婚", "name": "女神节专享" }
  ]
}
```
- `price`：金额（字符串数字，必填）
- `gender`：`男` / `女` / `all`（不限）
- `married`：`已婚` / `未婚` / `all`（不限）
- `name`：套餐全称（必填）

> 无需手写 JSON：在 App 内录入方案后，用「套餐映射 → 方案分享/导入 → 下载方案文件」即可生成，再提交到本仓库。
