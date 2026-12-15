// classifier.js — 离线自动分类引擎 (v2: 多信号打分)
// 信号权重(高→低): 用户覆盖 > 域名+路径规则 > host精确 > 根域(eTLD+1) > URL路径模式 > URL关键词 > 标题关键词
// 关键词匹配: 拉丁词必须落在词边界 (避免 ui⊂build / ide⊂video / mod⊂model 之类误判), 中文关键词用子串
// 完全离线，无外部依赖

(function (global) {
  'use strict';

  // ===== 分类规则 =====
  // domains: 精确域名(含子域) | 形如 'amazon.com/kindle' 表示 host+路径 | keywords: 标题/URL 关键词
  // paths: 以 '/' 开头的 URL 路径前缀模式
  const CATEGORIES = {
    ai: {
      name: 'AI', emoji: '🤖', color: '#7C3AED',
      domains: [
        'chatgpt.com', 'chat.openai.com', 'openai.com', 'claude.ai', 'anthropic.com',
        'gemini.google.com', 'bard.google.com', 'kimi.moonshot.cn', 'kimi.com', 'kimi.ai',
        'moonshot.cn', 'deepseek.com', 'chat.deepseek.com', 'yiyan.baidu.com',
        'qianwen.aliyun.com', 'tongyi.aliyun.com', 'zhipuai.cn', 'zhipu.cn', 'chatglm.cn',
        'wenxin.baidu.com', 'doubao.com', 'doubao-pro.com', 'coze.com', 'coze.cn',
        'yuanbao.tencent.com', 'hunyuan.tencent.com', 'perplexity.ai', 'mistral.ai',
        'groq.com', 'huggingface.co', 'replicate.com', 'midjourney.com', 'runwayml.com',
        'suno.ai', 'cursor.sh', 'cursor.com', 'poe.com', 'you.com', 'phind.com',
        'cerebras.ai', 'together.ai', 'fireworks.ai', 'anyscale.com', 'lepton.ai',
        'ollama.com', 'lmstudio.ai', 'jan.ai', 'gpt4all.io', 'private-gpt.com',
        'fastapi.ai', 'langchain.com', 'llamaindex.ai', 'pinecone.io', 'weaviate.io',
        'chroma.ai', 'qdrant.tech', 'milvus.io', 'arize.com', 'comet.com',
        'weights.gg', 'civitai.com', 'lexica.art', 'promptbase.com', 'flowgpt.com',
      ],
      keywords: ['gpt-4', 'gpt-4o', 'gpt-5', 'gpt-3', 'llm', '大模型', '提示词', 'prompt', 'llama', 'qwen', 'gemma', 'claude', 'gemini', '智能助手', 'ai 生成', 'aigc', 'embedding', '向量数据库']
    },
    dev: {
      name: '开发', emoji: '💻', color: '#06B6D4',
      domains: [
        'github.com', 'gitlab.com', 'bitbucket.org', 'gitee.com', 'coding.net',
        'stackoverflow.com', 'stackexchange.com', 'csdn.net', 'juejin.cn', 'jianshu.com',
        'segmentfault.com', 'oschina.net', 'cnblogs.com', 'v2ex.com', 'dev.to',
        'medium.com', 'hashnode.com', 'devdocs.io', 'mdn.mozilla.org',
        'developer.mozilla.org', 'developer.android.com', 'developer.apple.com',
        'docs.microsoft.com', 'learn.microsoft.com', 'cloud.google.com', 'aws.amazon.com',
        'console.cloud.google.com', 'portal.azure.com', 'vercel.com', 'netlify.com',
        'render.com', 'railway.app', 'fly.io', 'heroku.com', 'docker.com',
        'hub.docker.com', 'npmjs.com', 'pypi.org', 'crates.io', 'pkg.go.dev',
        'rust-lang.org', 'python.org', 'golang.org', 'nodejs.org', 'typescriptlang.org',
        'reactjs.org', 'vuejs.org', 'angular.io', 'svelte.dev', 'nextjs.org', 'nuxt.com',
        'vitejs.dev', 'webpack.js.org', 'eslint.org', 'prettier.io', 'jestjs.io',
        'cypress.io', 'playwright.dev', 'postman.com', 'insomnia.rest', 'swagger.io',
        'graphql.org', 'hasura.io', 'prisma.io', 'supabase.com', 'firebase.google.com',
        'appwrite.io', 'planetscale.com', 'neon.tech', 'cockroachlabs.com',
        'mongodb.com', 'redis.io', 'postgresql.org', 'mysql.com', 'mariadb.org',
        'elastic.co', 'grafana.com', 'prometheus.io', 'datadoghq.com', 'sentry.io',
        'git-scm.com', 'w3.org', 'caniuse.com', 'regex101.com', 'jsfiddle.net',
        'codepen.io', 'codesandbox.io', 'replit.com', 'stackblitz.com', 'glitch.com',
        'leetcode.com', 'leetcode.cn', 'lintcode.com', 'nowcoder.com', 'acwing.com',
        'codeforces.com', 'luogu.com.cn', 'loj.ac', 'hdu.edu.cn', 'poj.org',
        'vscode.dev', 'code.visualstudio.com', 'jetbrains.com', 'sublimetext.com',
        'atom.io', 'neovim.io', 'vim.org', 'emacswiki.org',
      ],
      keywords: ['代码', '编程', '开发', 'sdk', '前端', '后端', '算法', '数据结构', '面试', 'leetcode', '源码', 'repository', 'api 文档', 'framework', 'library', 'ide', 'debug', 'devops', 'ci/cd'],
      paths: ['/api']
    },
    learning: {
      name: '学习', emoji: '📚', color: '#10B981',
      domains: [
        'coursera.org', 'udemy.com', 'edx.org', 'khanacademy.org', 'udacity.com',
        'pluralsight.com', 'lynda.com', 'imooc.com', 'icourse163.org',
        'xuetangx.com', '51cto.com', 'runoob.com', 'w3school.com.cn', 'w3schools.com',
        'liaoxuefeng.com', 'hackerrank.com', 'codewars.com', 'educative.io',
        'frontendmentor.io', 'freecodecamp.org', 'codecademy.com', 'datacamp.com',
        'kaggle.com', 'kaggle.com/learn', 'openai.com/research', 'arxiv.org',
        'paperswithcode.com', 'distill.pub', 'scholar.google.com', 'semanticscholar.org',
        'pubmed.ncbi.nlm.nih.gov', 'researchgate.net', 'academia.edu', 'jstor.org',
        'scihub', 'cnki.net', 'wanfangdata.com.cn', 'cqvip.com',
        'wikipedia.org', 'wiki.org', 'baike.baidu.com', 'hudong.com',
      ],
      keywords: ['教程', '文档', '学习', 'tutorial', 'course', 'lesson', 'guide', '入门', '基础', '进阶', '手册', 'docs', 'wiki', '百科', '知识', '课程', 'paper', 'thesis', '研究', '学术'],
      paths: ['/tutorial', '/tutorials', '/course', '/courses', '/lesson', '/lessons', '/learn']
    },
    video: {
      name: '视频', emoji: '🎬', color: '#EF4444',
      domains: [
        'youtube.com', 'youtu.be', 'bilibili.com', 'b23.tv', 'tiktok.com', 'douyin.com',
        'kuaishou.com', 'youku.com', 'v.qq.com', 'iqiyi.com', 'iq.com', 'mgtv.com',
        'tv.sohu.com', 'le.com', 'pptv.com', 'acfun.cn', 'nicovideo.jp', 'vimeo.com',
        'dailymotion.com', 'twitch.tv', 'netflix.com', 'disneyplus.com', 'hbomax.com',
        'primevideo.com', 'paramountplus.com', 'crunchyroll.com', 'tv.cctv.com',
        'm.youtube.com', 'rumble.com', 'odysee.com', 'peertube.org',
      ],
      keywords: ['视频', 'movie', '剧', '动画', 'anime', '综艺', 'tv show', '电影', '短剧', '短片', 'clip', '剧集'],
      paths: ['/watch', '/video', '/videos', '/shorts', '/play']
    },
    music: {
      name: '音乐', emoji: '🎵', color: '#F59E0B',
      domains: [
        'music.163.com', 'y.qq.com', 'kugou.com', 'kuwo.cn', 'ximalaya.com',
        'music.apple.com', 'open.spotify.com', 'spotify.com', 'soundcloud.com',
        'bandcamp.com', 'deezer.com', 'tidal.com', 'pandora.com', 'last.fm',
        'mixcloud.com', 'genius.com', 'gaana.com', 'music.youtube.com',
        'yinyue.qq.com', 'ximalaya.cn', 'lizhi.fm', 'qingting.fm',
      ],
      keywords: ['音乐', '歌曲', '专辑', '歌单', 'mv', 'music', 'song', 'album', 'playlist', 'podcast', '广播', '电台', '有声书', '主播'],
      paths: ['/song', '/songs', '/album', '/albums', '/playlist']
    },
    shopping: {
      name: '购物', emoji: '🛒', color: '#FB923C',
      domains: [
        'taobao.com', 'tmall.com', 'jd.com', 'pinduoduo.com', 'suning.com',
        'gome.com.cn', 'amazon.com', 'amazon.cn', 'amazon.co.jp', 'ebay.com',
        'aliexpress.com', 'alibaba.com', '1688.com', 'shopify.com', 'etsy.com',
        'walmart.com', 'target.com', 'bestbuy.com', 'ikea.com', 'wayfair.com',
        'asos.com', 'zara.com', 'hm.com', 'uniqlo.com', 'nike.com', 'adidas.com',
        'apple.com/shop', 'mi.com', 'huawei.com', 'vip.com', 'kaola.com',
        'yamibuy.com', 'tmall.hk', 'sasa.com',
      ],
      keywords: ['购物', '商城', '店铺', '商品', '订单', '购物车', 'shop', 'store', 'mall', 'buy', 'sale', '折扣', '优惠券', 'deal', 'price', '拼单', '秒杀'],
      paths: ['/cart', '/checkout', '/product', '/products', '/item', '/goods', '/shop']
    },
    social: {
      name: '社交', emoji: '💬', color: '#3B82F6',
      domains: [
        'weibo.com', 'weibo.cn', 'twitter.com', 'x.com', 'facebook.com', 'fb.com',
        'instagram.com', 'linkedin.com', 'reddit.com', 'discord.com', 'discord.gg',
        'telegram.org', 'web.telegram.org', 'whatsapp.com', 'web.whatsapp.com',
        'signal.org', 'messenger.com', 'snapchat.com', 'pinterest.com', 'tumblr.com',
        'mastodon.social', 'threads.net', 'qzone.qq.com', 'renren.com', 'douban.com',
        'xiaohongshu.com', 'xhslink.com', 'taptap.com', 'mastodon.online',
        'bsky.app', 'lobste.rs', 'lemmy.world', 'raddle.me', 'matrix.org',
        'zhihu.com', 't.me',
      ],
      keywords: ['微博', '朋友圈', '动态', 'tweet', '社区', 'community', 'forum', '讨论', '评论', '留言']
    },
    news: {
      name: '新闻', emoji: '📰', color: '#64748B',
      domains: [
        'news.sina.com.cn', 'news.qq.com', 'news.163.com', 'news.sohu.com',
        'news.baidu.com', 'news.cctv.com', 'people.com.cn', 'xinhuanet.com',
        'chinadaily.com.cn', 'huanqiu.com', 'thepaper.cn', 'guancha.cn',
        'ifeng.com', '36kr.com', 'huxiu.com', 'geekpark.net', 'pingwest.com',
        'tmtpost.com', 'sspai.com', 'ithome.com', 'leiphone.com', 'cnbeta.com',
        'solidot.org', 'bbc.com', 'bbc.co.uk', 'cnn.com', 'nytimes.com',
        'washingtonpost.com', 'theguardian.com', 'reuters.com', 'bloomberg.com',
        'wsj.com', 'ft.com', 'economist.com', 'wired.com', 'theverge.com',
        'arstechnica.com', 'techcrunch.com', 'engadget.com', 'cnet.com',
        'rfi.fr', 'dw.com', 'voachinese.com', 'bbcchinese.com',
      ],
      keywords: ['新闻', '资讯', '报道', 'news', 'headline', 'journal', 'press', '媒体', 'rss', '订阅'],
      paths: ['/news']
    },
    game: {
      name: '游戏', emoji: '🎮', color: '#A855F7',
      domains: [
        'steampowered.com', 'steam.com', 'epicgames.com', 'playstation.com',
        'xbox.com', 'nintendo.com', 'riot.com', 'leagueoflegends.com',
        'minecraft.net', 'roblox.com', 'ea.com', 'ubisoft.com', 'blizzard.com',
        'battle.net', 'ign.com', 'gamespot.com', 'metacritic.com', 'nexon.com',
        'netmarble.com', 'hoyoverse.com', 'mihoyo.com', 'genshin.hoyoverse.com',
        'honkaistarrail.com', 'zenlesszonezero.com', 'wutheringwaves.com',
        'toweroffantasy.com', 'taptap.cn', 'ourplay.net', '3dm.com',
        'gamersky.com', 'pcgames.com.cn', 'a9vg.com', 'yxdown.com',
        'nexusmods.com', 'curseforge.com', 'mod.io', 'speedrun.com',
      ],
      keywords: ['游戏', '电竞', '攻略', 'game', 'gaming', 'esports', 'steam', 'switch', 'ps5', 'xbox', 'mmo', 'rpg', 'fps', '英雄', '副本', 'mod']
    },
    cloud: {
      name: '云盘', emoji: '☁️', color: '#0EA5E9',
      domains: [
        'pan.baidu.com', 'yun.baidu.com', 'cloud.189.cn', 'lanzou.com',
        'lanzoux.com', 'cowtransfer.com', 'wenshushu.cn', 'weiyun.com',
        'pan.quark.cn', 'aliyundrive.com', 'alipan.com', 'drive.google.com',
        'docs.google.com', 'onedrive.com', 'onedrive.live.com', '1drv.ms',
        'dropbox.com', 'mega.nz', 'box.com', 'icloud.com', 'wetransfer.com',
        'mediafire.com', '4shared.com', 'pcloud.com', 'sync.com', 'icedrive.net',
        'terabox.com', 'disk.yandex.com',
      ],
      keywords: ['网盘', '云盘', '云存储', 'cloud', 'drive', 'storage', '网盘下载', '文件分享']
    },
    mail: {
      name: '邮箱', emoji: '📧', color: '#DC2626',
      domains: [
        'mail.google.com', 'gmail.com', 'outlook.live.com', 'outlook.com',
        'hotmail.com', 'mail.qq.com', 'mail.163.com', 'mail.126.com',
        'mail.sina.com', 'mail.yahoo.com', 'mail.ru', 'mail.aol.com',
        'mail.proton.me', 'proton.me', 'tutanota.com', 'zoho.com', 'fastmail.com',
        'yandex.com/mail', 'naver.com/mail',
      ],
      keywords: ['邮箱', 'mail', 'email', 'inbox', '收件箱', '邮件']
    },
    finance: {
      name: '金融', emoji: '🏦', color: '#16A34A',
      domains: [
        'alipay.com', 'pay.weixin.qq.com', 'tenpay.com', 'icbc.com.cn', 'ccb.com',
        'abc.com.cn', 'boc.cn', 'bosc.cn', 'pingan.com.cn', 'cmbchina.com',
        'cib.com.cn', 'spdb.com.cn', 'ceb.com.cn', 'cmschina.com', 'bankcomm.com',
        'hxb.com.cn', 'citicbank.com', 'paypal.com', 'wise.com', 'westernunion.com',
        'stripe.com', 'squareup.com', 'venmo.com', 'coinbase.com', 'binance.com',
        'okx.com', 'huobi.com', 'bybit.com', 'kraken.com', 'crypto.com',
        'metamask.io', 'etherscan.io', 'bitcoin.org', 'kucoin.com', 'gate.io',
        'mexc.com', 'bitget.com', 'coinmarketcap.com', 'coingecko.com',
        'coindesk.com', 'cointelegraph.com', 'eastmoney.com', '10jqka.com.cn',
        'hexun.com', 'xueqiu.com', 'tonghuashun.com', 'ths.com.cn',
        'finance.sina.com', 'money.sohu.com', 'wallstreetcn.com',
        'jiemian.com', 'yicai.com', 'stcn.com', 'cnstock.com',
      ],
      keywords: ['银行', '支付', '股票', '基金', '理财', '保险', 'bank', 'pay', 'stock', 'finance', 'investment', 'trading', '钱包', 'wallet', '区块链', 'blockchain', '比特币', '以太坊', '量化']
    },
    design: {
      name: '设计', emoji: '🎨', color: '#EC4899',
      domains: [
        'figma.com', 'sketch.com', 'invisionapp.com', 'adobe.com', 'xd.adobe.com',
        'photoshop.com', 'illustrator.com', 'dribbble.com', 'behance.net',
        'pinterest.com', 'awwwards.com', 'land-book.com', 'onepagelove.com',
        'siteinspire.com', 'typewolf.com', 'myfonts.com', 'fonts.google.com',
        'typekit.com', 'iconfont.cn', 'iconfinder.com', 'flaticon.com',
        'icons8.com', 'undraw.co', 'blush.design', 'coolors.co', 'colorhunt.co',
        'khroma.co', 'color.adobe.com', 'htmlcolorcodes.com', 'pexels.com',
        'unsplash.com', 'pixabay.com', 'stocksnap.io', 'thenounproject.com',
        'lottiefiles.com', 'rive.app', 'framer.com',
        'mobbin.com', 'screenshots.pro', 'lapa.ninja', 'saaslandingpage.com',
        'reallygoodemails.com', 'goodemailcopy.com', 'mailchimp.com',
      ],
      keywords: ['设计', '素材', '配色', '字体', '图标', 'design', 'ui', 'ux', 'figma', 'sketch', 'photoshop', 'illustration', 'icon', 'font', 'color', 'palette', 'mockup', '海报', 'banner']
    },
    map: {
      name: '地图', emoji: '🗺️', color: '#22C55E',
      domains: [
        'map.baidu.com', 'maps.baidu.com', 'amap.com', 'gaode.com',
        'maps.google.com', 'google.com/maps', 'map.qq.com', 'map.51ditu.com',
        'openstreetmap.org', 'mapbox.com', 'here.com', 'bing.com/maps',
        'mapquest.com', 'tomtom.com', 'maps.apple.com', 'kakaomap.com',
        'map.kakao.com', 'maps.yandex.com', '2gis.com', 'map.sogou.com',
        'map.bar.com', 'citymapper.com', 'moovit.com', 'uber.com',
      ],
      keywords: ['地图', '导航', '路线', 'map', 'maps', 'navigation', 'route', '坐标', 'gis', '路况', '打车'],
      paths: ['/maps', '/directions']
    },
    reading: {
      name: '阅读', emoji: '📖', color: '#8B5CF6',
      domains: [
        'qidian.com', 'zongheng.com', '17k.com', 'faloo.com', 'xxsy.net',
        'hongxiu.com', 'jjwxc.net', 'lcread.com', 'yuewen.com', 'fanqienovel.com',
        'fanqie.com', 'qimao.com', 'shuqi.com', 'chaoxs.com', 'xiaoshuo.com',
        'wuxiaworld.com', 'royalroad.com', 'lightnovel.com', 'syosetu.com',
        'kakuyomu.jp', 'wenku.baidu.com', 'docin.com', 'doc88.com',
        'max.book118.com', 'pdfdrive.com', 'zlibrary.com', 'z-lib.org',
        'annas-archive.org', 'gutenberg.org', 'standardebooks.org',
        'goodreads.com', 'douban.com', 'weread.qq.com', 'kindle.cn',
        'amazon.com/kindle', 'h5.read.qq.com', 'reader.yourdou.com',
      ],
      keywords: ['小说', '阅读', '书籍', '电子书', '连载', '章节', 'novel', 'ebook', 'book', 'reading', 'chapter', '轻小说', '网文'],
      paths: ['/book', '/books', '/chapter', '/chapters', '/novel']
    },
    tools: {
      name: '工具', emoji: '🛠️', color: '#0891B2',
      domains: [
        'translate.google.com', 'fanyi.baidu.com', 'fanyi.youdao.com', 'deepl.com',
        'iciba.com', 'dict.cn', 'youdao.com', 'convertio.co', 'cloudconvert.com',
        'ilovepdf.com', 'smallpdf.com', 'pdfescape.com', 'sejda.com', 'tinyjpg.com',
        'tinypng.com', 'squoosh.app', 'compressor.io', 'base64.guru',
        'jwt.io', 'json.cn', 'jsoneditoronline.org', 'jsonformatter.org',
        'urldecoder.org', 'uuidgenerator.com', 'hashgenerator.com',
        'gtmetrix.com', 'pagespeed.web.dev', 'pingdom.com',
        'who.is', 'ipinfo.io', 'ip-api.com', 'speedtest.net',
        'fast.com', 'processon.com', 'draw.io', 'app.diagrams.net',
        'lucidchart.com', 'mindmeister.com', 'miro.com', 'whimsical.com',
        'notion.so', 'obsidian.md', 'typora.io', 'yuque.com', 'feishu.cn',
        'larksuite.com', 'trello.com', 'asana.com', 'clickup.com', 'monday.com',
        'jira.atlassian.com', 'confluence.atlassian.com', 'slack.com',
        'airtable.com', 'wolframalpha.com', 'mathway.com', 'geogebra.org',
        'desmos.com', 'symbolab.com', 'calculator.net', 'rapidtables.com',
        'unitconverters.net', 'timeanddate.com', 'calendar.google.com',
        'outlook.live.com/calendar', 'raycast.com', 'alfredapp.com',
        'it-tools.tech', 'devutils.com', 'crxjs.com',
        'google.com', 'baidu.com', 'bing.com', 'duckduckgo.com', 'sogou.com', 'so.com',
      ],
      keywords: ['工具', '转换', '压缩', '加密', '解码', 'tool', 'convert', 'compress', 'encode', 'decode', 'utility', '计算', '查询', '在线', '生成器', 'generator', 'ocr', '翻译']
    },
    archive: {
      name: '归档', emoji: '🗄️', color: '#475569',
      domains: ['archive.org', 'web.archive.org'],
      keywords: ['归档', 'archive', '备份', 'backup', '历史快照', 'wayback', 'snapshot']
    },
    other: {
      name: '其他', emoji: '❓', color: '#94A3B8',
      domains: [], keywords: []
    }
  };

  // ===== 匹配工具 =====

  // 提取 host (e.g. "https://www.github.com/foo" -> "www.github.com")
  function extractHost(url) {
    try {
      const u = new URL(url);
      return u.hostname.toLowerCase();
    } catch (e) {
      return '';
    }
  }

  // 提取 pathname (e.g. "https://a.com/Video/x" -> "/video/x")
  function extractPath(url) {
    try {
      return new URL(url).pathname.toLowerCase();
    } catch (e) {
      return '';
    }
  }

  // 常见 ccTLD 二级公共后缀 (com.cn / co.uk ...)，用于正确取 eTLD+1
  const SECOND_LEVEL_SUFFIXES = new Set([
    'com.cn', 'net.cn', 'org.cn', 'gov.cn', 'edu.cn', 'ac.cn', 'mil.cn',
    'com.hk', 'com.tw', 'com.mo', 'co.uk', 'org.uk', 'ac.uk', 'gov.uk', 'me.uk',
    'co.jp', 'ne.jp', 'or.jp', 'ac.jp', 'go.jp', 'co.kr', 'or.kr', 'ne.kr',
    'com.au', 'net.au', 'org.au', 'com.br', 'com.sg', 'com.my', 'com.tr', 'com.mx',
    'com.ar', 'com.ph', 'com.vn', 'co.th', 'co.id', 'co.in', 'com.pk', 'com.ua',
    'com.eg', 'com.sa', 'com.qa', 'com.pe', 'com.co', 'com.ve', 'com.ng', 'com.gh',
    'com.ke', 'com.za', 'com.bd', 'com.np', 'com.lk', 'com.mm', 'com.kh',
    'co.nz', 'co.za', 'co.il'
  ]);

  // 提取根域 (eTLD+1): "www.github.com" -> "github.com"; "www.bbc.co.uk" -> "bbc.co.uk"
  function extractRootDomain(host) {
    if (!host) return '';
    const parts = host.split('.');
    if (parts.length <= 2) return host;
    const last2 = parts.slice(-2).join('.');
    if (SECOND_LEVEL_SUFFIXES.has(last2) && parts.length >= 3) {
      return parts.slice(-3).join('.');
    }
    return last2;
  }

  function stripWww(host) {
    return host && host.startsWith('www.') ? host.slice(4) : host;
  }

  // 关键词匹配:
  //  - 含中文的关键词 (无词边界概念) → 子串匹配
  //  - 纯拉丁关键词 → 必须落在词边界上
  //    (避免 'ui' 命中 'build'、'ide' 命中 'video'、'mod' 命中 'model' 之类误判)
  function isWordChar(ch) {
    return !!ch && /[a-z0-9]/.test(ch);
  }

  function hasKeyword(haystack, kw) {
    if (!haystack || !kw) return false;
    const h = String(haystack).toLowerCase();
    const k = String(kw).toLowerCase();
    if (/[^\x00-\x7f]/.test(k)) return h.indexOf(k) !== -1;
    let from = 0;
    while (from <= h.length) {
      const i = h.indexOf(k, from);
      if (i === -1) return false;
      const before = i === 0 ? '' : h[i - 1];
      const after = h[i + k.length] || '';
      if (!isWordChar(before) && !isWordChar(after)) return true;
      from = i + 1;
    }
    return false;
  }

  // 路径模式: 以 '/' 开头的前缀 (pathname === '/video' 或 '/video/...')
  function pathMatches(pathname, pattern) {
    if (!pathname || !pattern) return false;
    if (pathname === pattern) return true;
    return pathname.indexOf(pattern + '/') === 0;
  }

  // 打分信号权重
  const SCORE = {
    DOMAIN_PATH: 100,   // host + 路径 规则 (如 amazon.com/kindle)
    DOMAIN: 95,         // host 精确
    ROOT_DOMAIN: 90,    // eTLD+1
    PATH: 40,           // URL 路径模式
    URL_KEYWORD: 20,    // URL 关键词 (词边界)
    TITLE_KEYWORD: 15   // 标题关键词 (词边界)
  };

  function scoreToConfidence(s) {
    if (s >= 95) return 0.95;
    if (s >= 90) return 0.9;
    if (s >= 40) return 0.75;
    if (s >= 20) return 0.7;
    if (s >= 15) return 0.6;
    return 0.5;
  }

  // 分类入口
  // bookmark: { id, title, url, dateAdded }
  // overrides: { [bookmarkId]: categoryKey } — 用户手动覆盖
  // 返回 { category, confidence, source: 'override'|'domain-path'|'domain'|'root-domain'|'path'|'url'|'title'|'fallback' }
  function classify(bookmark, overrides) {
    overrides = overrides || {};
    const id = bookmark.id;

    // 1. 用户覆盖 (最高优先级)
    if (overrides[id]) {
      const key = overrides[id];
      if (CATEGORIES[key]) {
        return { category: key, confidence: 1.0, source: 'override' };
      }
    }

    const url = bookmark.url || '';
    const host = extractHost(url);
    const hostNoWww = stripWww(host);
    const rootDomain = extractRootDomain(host);
    const pathname = extractPath(url);
    const urlLower = url.toLowerCase();
    const titleLower = (bookmark.title || '').toLowerCase();

    const scores = {};
    const sources = {};

    function add(catKey, score, source) {
      if (!(catKey in scores) || score > scores[catKey]) {
        scores[catKey] = score;
        sources[catKey] = source;
      }
    }

    for (const key of Object.keys(CATEGORIES)) {
      if (key === 'other') continue;
      const cat = CATEGORIES[key];

      // 2. 域名规则
      for (const d of (cat.domains || [])) {
        const dl = String(d).toLowerCase();
        const slash = dl.indexOf('/');
        if (slash === -1) {
          if (dl === host || dl === hostNoWww) add(key, SCORE.DOMAIN, 'domain');
          else if (rootDomain && dl === rootDomain) add(key, SCORE.ROOT_DOMAIN, 'root-domain');
        } else {
          const dHost = dl.slice(0, slash);
          const dPath = dl.slice(slash);
          const hostOk = host === dHost || hostNoWww === dHost || host.endsWith('.' + dHost);
          if (hostOk && pathMatches(pathname, dPath)) {
            add(key, SCORE.DOMAIN_PATH, 'domain-path');
          }
        }
      }

      // 3. URL 路径模式
      for (const p of (cat.paths || [])) {
        if (pathMatches(pathname, String(p).toLowerCase())) add(key, SCORE.PATH, 'path');
      }

      // 4. URL 关键词
      for (const kw of (cat.keywords || [])) {
        if (hasKeyword(urlLower, kw)) add(key, SCORE.URL_KEYWORD, 'url');
      }

      // 5. 标题关键词
      for (const kw of (cat.keywords || [])) {
        if (hasKeyword(titleLower, kw)) add(key, SCORE.TITLE_KEYWORD, 'title');
      }
    }

    // 取最高分 (同分时按 CATEGORIES 定义顺序 → 先定义的胜出)
    let bestCat = 'other';
    let bestScore = 0;
    let bestSource = 'fallback';
    for (const key of Object.keys(scores)) {
      if (scores[key] > bestScore) {
        bestScore = scores[key];
        bestCat = key;
        bestSource = sources[key];
      }
    }

    if (bestScore === 0) {
      return { category: 'other', confidence: 0.0, source: 'fallback' };
    }
    return { category: bestCat, confidence: scoreToConfidence(bestScore), source: bestSource };
  }

  // 批量分类 — 返回扁平结构: [{ ...bookmark, category, confidence, source }]
  function classifyAll(bookmarks, overrides) {
    return bookmarks.map(b => {
      const r = classify(b, overrides);
      return Object.assign({}, b, {
        category: r.category,
        confidence: r.confidence,
        source: r.source
      });
    });
  }

  // 暴露 API
  global.BookmarkClassifier = {
    classify,
    classifyAll,
    CATEGORIES,
    extractHost,
    extractPath,
    extractRootDomain,
    hasKeyword
  };
})(typeof window !== 'undefined' ? window : this);
