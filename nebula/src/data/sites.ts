// Sub-sites under nut.in.th, shown on the /sites/ page.
// Cover images live in src/assets/sites/<id>.(png|jpg|webp) and are optional.

export interface SubSite {
  id: string; // matches the cover file name
  host: string; // e.g. 'lunax.nut.in.th'
  name: string;
  description: { th: string; en: string };
  status?: 'live' | 'wip'; // 'wip' shows a quiet "in progress" note
  href?: string; // where the card links; defaults to https://<host>/
}

export const subSites: SubSite[] = [
  {
    id: 'nebula',
    host: 'nebula.nut.in.th',
    name: 'NebulaStudio',
    description: {
      th: 'เตรียมและอัปโหลด YouTube Shorts ไปยังช่องของคุณเองแบบอัตโนมัติ',
      en: 'YouTube Shorts automation: prepare Shorts and publish them to your own channel',
    },
    href: '/nebula-studio/',
  },
  {
    id: 'lunax',
    host: 'lunax.nut.in.th',
    name: 'Lunax Gold',
    description: {
      th: 'แดชบอร์ดบอทเทรดทองบน MetaTrader 5',
      en: 'Dashboard for a gold trading bot on MetaTrader 5',
    },
  },
  {
    id: 'hyperion',
    host: 'hyperion.nut.in.th',
    name: 'Hyperion',
    description: {
      th: 'Idea Autopilot บอทที่จดไอเดีย แล้วค้นคว้าและลงมือสร้างให้ตอนเราไม่อยู่',
      en: 'Idea Autopilot: a bot that collects ideas, then researches and builds them while you are away',
    },
  },
  {
    id: '24fps',
    host: '24fps.nut.in.th',
    name: '24fps',
    description: {
      th: 'สตูดิโอทำหนังด้วย AI ใช้โมเดลวิดีโอ ComfyUI ที่รันในเครื่อง',
      en: 'AI film studio that makes films with local ComfyUI video models',
    },
  },
  {
    id: 'polaris',
    host: 'polaris.nut.in.th',
    name: 'Polaris',
    description: {
      th: 'จัดการ Cloudflare Tunnel ของเครื่อง ให้เว็บในเครือทั้งหมดออกอินเทอร์เน็ตได้',
      en: 'Cloudflare Tunnel manager that puts the apps on this machine online',
    },
  },
];
