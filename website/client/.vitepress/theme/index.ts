import { type Theme, useData, withBase } from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import { h } from 'vue';
import GuideMarkdown from '../../components/GuideMarkdown.vue';
import Home from '../../components/Home.vue';
import HomeBadges from '../../components/HomeBadges.vue';
import NavBarGitHubStar from '../../components/NavBarGitHubStar.vue';
import { getGuideMarkdownPath } from '../../components/utils/guideMarkdown';
import './custom.css';

export default {
  extends: DefaultTheme,
  Layout: () => {
    const { page } = useData();
    return h(DefaultTheme.Layout, null, {
      'doc-before': () => {
        const path = getGuideMarkdownPath(page.value.relativePath);
        return path && h(GuideMarkdown, { key: path, href: withBase(path) });
      },
      'home-hero-after': () => h(Home),
      'home-features-after': () => h(HomeBadges),
      'nav-bar-content-after': () => h(NavBarGitHubStar),
    });
  },
} satisfies Theme;
