const BRAND = '品牌名';

export const pageMeta = {
  overview: {
    title: `积分中心 | ${BRAND}`,
    description: '查看可用积分、冻结积分与即将过期积分',
    robots: 'noindex, nofollow',
  },
  ledger: {
    title: `积分明细 | ${BRAND}`,
    description: '查询积分收支流水与变动详情',
    robots: 'noindex, nofollow',
  },
} as const;

export function applyPageMeta(meta: { title: string; description: string; robots: string }) {
  document.title = meta.title;
  const setMeta = (name: string, content: string) => {
    let el = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement | null;
    if (!el) {
      el = document.createElement('meta');
      el.name = name;
      document.head.appendChild(el);
    }
    el.content = content;
  };
  setMeta('description', meta.description);
  setMeta('robots', meta.robots);
}
