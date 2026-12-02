# 个人学术主页

这是可直接放到 GitHub Pages 的中英双语静态主页。打开 `index.html` 即可预览。文字、样式和插图脚本均位于此目录，无需安装依赖。

## 更新内容

- 在 `profile-data.js` 填写中英文署名、单位、公开邮箱、GitHub、ORCID、Google Scholar 和简历链接。有论文后，向 `publications` 数组添加记录。仅填写实际信息，未填写的字段会自动隐藏。
- 每条论文支持 `title`、`authors`、`venue`、`url` 和 `code`。标题、作者和刊会可以使用单个字符串，也支持含 `zh` 和 `en` 两个字段的对象。填写刊会和年份时请沿用正式出版记录。
- 在 `index.html` 成对修改标有 `lang="zh-CN"` 和 `lang="en"` 的简介、项目说明和图注。插接示意由 `illustration.js` 绘制。
- 如需提供简历，可将公开 PDF 放在仓库中并填写相对路径，例如 `./assets/cv.pdf`。

## 部署到 GitHub Pages

在自己的 GitHub 账号创建公开仓库，将本目录下的文件及 `.nojekyll` 提交到 `main` 分支根目录。打开仓库的 **Settings → Pages**，将来源设为 **Deploy from a branch**，选择 `main` 和 `/ (root)`，保存后等待部署完成。

仓库名为 `<用户名>.github.io` 时，主页位于该账号的根域名。其他仓库名会使用对应的仓库子路径。页面已使用相对资源链接。部署完成后的确切网址可在 Pages 设置页查看。[GitHub Pages 官方文档](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 模板

采用 Yaoyao Liu 的 Minimal Light 官方静态 HTML 版本，以其双栏主页及出版物结构为基础，添加了中英文切换、项目插图、按需显示的个人资料和打印样式。上游提交为 `3786d5d480d2cfb1e384ae83bf43752998d78f80`。两份上游样式位于 `minimal-light.css` 和 `publications.css`，本地样式位于 `site.css`。上游 CC0 1.0 许可保存在 `LICENSE-Minimal-Light`。[模板源码](https://github.com/yaoyao-liu/minimal-light/tree/3786d5d480d2cfb1e384ae83bf43752998d78f80/html_source_file) · [模板演示](https://minimal-light-theme.yliu.me/)
