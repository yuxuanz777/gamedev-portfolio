<template>
  <div class="design-lab">
    <header class="lab-toolbar">
      <div class="lab-title">
        <strong>本地设计实验室</strong>
        <span>仅开发环境可见 · 不会进入发布构建</span>
      </div>

      <div class="lab-options" role="tablist" aria-label="选择设计方案">
        <template v-for="option in options" :key="option.id">
          <span v-if="option.id === 'a'" class="lab-divider" aria-hidden="true"></span>
          <button
            type="button"
            role="tab"
            :aria-selected="selected === option.id"
            :class="{ active: selected === option.id }"
            @click="selectConcept(option.id)"
          >
            <b>{{ option.index }}</b>
            <span>{{ option.name }}</span>
          </button>
        </template>
      </div>

      <div class="lab-actions">
        <button type="button" @click="toggleLocale">{{ locale === 'zh' ? 'EN' : '中文' }}</button>
        <router-link to="/">退出预览</router-link>
      </div>
    </header>

    <aside v-if="noteOpen" class="lab-note">
      <span>{{ activeOption.index }}</span>
      <div>
        <strong>{{ activeOption.name }}</strong>
        <p>{{ activeOption.note }}</p>
      </div>
      <button type="button" class="lab-note-close" aria-label="收起说明" @click="noteOpen = false">×</button>
    </aside>
    <button v-else type="button" class="lab-note-open" @click="noteOpen = true">说明</button>

    <div class="lab-canvas">
      <component :is="activeComponent" :locale="locale" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from '@/i18n'
import ReferoConcept from '@/design-lab/ReferoConcept.vue'
import StudioConcept from '@/design-lab/StudioConcept.vue'
import KineticConcept from '@/design-lab/KineticConcept.vue'
import WorkbenchConcept from '@/design-lab/v3/WorkbenchConcept.vue'
import LevelSelectConcept from '@/design-lab/v3/LevelSelectConcept.vue'
import GildedConcept from '@/design-lab/v3/GildedConcept.vue'
import type { LabLocale } from '@/design-lab/content'

type ConceptId = 'v3a' | 'v3b' | 'v3c' | 'a' | 'b' | 'c'

const options = [
  {
    id: 'v3a' as const,
    index: 'A',
    name: '设计工作台',
    note: 'v3 P0。中性石墨外壳，规格表式游戏列表；悬停、聚焦或点按一行，右侧图纸上的 VII 线框会按层“盖”成该项目的像素 VII。',
    component: WorkbenchConcept
  },
  {
    id: 'v3b' as const,
    index: 'B',
    name: '关卡选择大厅',
    note: 'v3 P0.5（已选定）。一局作品集：选关 → 小主角跳进建筑 → 像素转场进关 → 读完一节掉一枚能力徽章 → 结算 → 回大厅点亮图鉴。←/→ 选关，Enter 进入，Esc 返回，` 调试视图；示范关卡是重返艾泽拉斯。',
    component: LevelSelectConcept
  },
  {
    id: 'v3c' as const,
    index: 'C',
    name: '收敛奇幻',
    note: 'v3 P0。保留暗金和手稿气质，去掉符文圈、余烬和法典弹窗；选中条目时金线 VII 从中心显影出像素世界。',
    component: GildedConcept
  },
  {
    id: 'a' as const,
    index: 'v2A',
    name: '叙事型作品集',
    note: '保留暗色奇幻气质，用编辑式排版、真实项目画面和克制的金色细节，让作品更像一本被精心编排的创作档案。',
    component: ReferoConcept
  },
  {
    id: 'b' as const,
    index: 'v2B',
    name: '招聘型设计档案',
    note: '高对比浅色方案，把身份、网易经历与代表作压缩进快速扫描路径，最适合招聘者在短时间内判断匹配度。',
    component: StudioConcept
  },
  {
    id: 'c' as const,
    index: 'v2C',
    name: '沉浸型战斗界面',
    note: '在现有幻想世界观上增强光标聚光、磁吸按钮和分层动效；交互来自 React Bits 当前源码，并已按 Vue 架构重写。',
    component: KineticConcept
  }
]

const route = useRoute()
const router = useRouter()
const { locale: siteLocale, toggleLocale } = useI18n()
const queryConcept = options.find((option) => option.id === route.query.concept)?.id
const selected = ref<ConceptId>(queryConcept ?? 'v3a')
const noteOpen = ref(route.query.note !== '0')
const locale = computed(() => siteLocale.value as LabLocale)
const activeOption = computed(() => options.find((option) => option.id === selected.value) ?? options[0])
const activeComponent = computed(() => activeOption.value.component)

function selectConcept(concept: ConceptId) {
  selected.value = concept
  void router.replace({ query: { ...route.query, concept } })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<style scoped>
.design-lab {
  min-height: 100vh;
  background: #111310;
}

.lab-toolbar {
  position: sticky;
  top: 0;
  z-index: 80;
  min-height: 66px;
  padding: 9px 16px;
  display: grid;
  grid-template-columns: minmax(190px, 1fr) auto minmax(190px, 1fr);
  align-items: center;
  gap: 16px;
  color: #efeee9;
  border-bottom: 1px solid rgba(255, 255, 255, 0.11);
  background: rgba(17, 19, 16, 0.94);
  box-shadow: 0 10px 35px rgba(0, 0, 0, 0.24);
  backdrop-filter: blur(16px);
  font-family: Inter, "Noto Sans SC", "Microsoft YaHei", sans-serif;
}

.lab-title { display: flex; flex-direction: column; gap: 3px; }
.lab-title strong { font-size: 0.78rem; letter-spacing: 0.04em; }
.lab-title span { color: #92978e; font-size: 0.65rem; letter-spacing: 0.03em; }

.lab-options {
  display: flex;
  padding: 4px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.035);
}
.lab-options button,
.lab-actions button,
.lab-actions a {
  min-height: 38px;
  border: 0;
  color: #aeb2aa;
  background: transparent;
  font: inherit;
  font-size: 0.7rem;
  cursor: pointer;
}
.lab-options button { padding: 0 13px; display: flex; align-items: center; gap: 7px; border-radius: 6px; transition: color 120ms ease-out, background-color 120ms ease-out; }
.lab-options button b { color: #caae70; font-size: 0.62rem; }
.lab-options button:hover { color: #f6f4ec; }
.lab-options button.active { color: #10130f; background: #d4bd82; }
.lab-options button.active b { color: #10130f; }

.lab-actions { justify-self: end; display: flex; align-items: center; gap: 8px; }
.lab-actions button,
.lab-actions a { padding: 0 12px; display: inline-flex; align-items: center; justify-content: center; border: 1px solid rgba(255, 255, 255, 0.13); border-radius: 6px; }
.lab-actions button:hover,
.lab-actions a:hover { color: #f5f2e8; border-color: rgba(212, 189, 130, 0.58); }

.lab-note {
  position: fixed;
  right: 18px;
  bottom: 18px;
  z-index: 60;
  width: min(390px, calc(100% - 36px));
  padding: 15px 16px;
  display: grid;
  grid-template-columns: 30px 1fr;
  gap: 12px;
  color: #efeee9;
  border: 1px solid rgba(212, 189, 130, 0.25);
  border-radius: 8px;
  background: rgba(14, 16, 13, 0.91);
  box-shadow: 0 16px 45px rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(14px);
  font-family: Inter, "Noto Sans SC", "Microsoft YaHei", sans-serif;
}
.lab-note > span { width: 28px; height: 28px; display: grid; place-items: center; color: #10130f; border-radius: 50%; background: #d4bd82; font-size: 0.68rem; font-weight: 800; }
.lab-note strong { font-size: 0.76rem; }
.lab-note p { margin: 5px 0 0; color: #a7aaa3; font-size: 0.68rem; line-height: 1.55; }
.lab-note { padding-right: 40px; }
.lab-note-close,
.lab-note-open {
  border: 1px solid rgba(212, 189, 130, 0.35);
  color: #efeee9;
  background: rgba(14, 16, 13, 0.91);
  font: inherit;
  cursor: pointer;
}
.lab-note-close { position: absolute; top: 6px; right: 6px; width: 32px; height: 32px; border: 0; background: transparent; font-size: 1.1rem; }
.lab-note-open { position: fixed; right: 18px; bottom: 18px; z-index: 60; min-height: 40px; padding: 0 14px; border-radius: 6px; font-family: Inter, "Noto Sans SC", sans-serif; font-size: 0.72rem; }
.lab-divider { width: 1px; margin: 6px 4px; background: rgba(255, 255, 255, 0.16); }
.lab-canvas { min-height: calc(100vh - 66px); }

@media (max-width: 940px) {
  .lab-toolbar { grid-template-columns: 1fr auto; }
  .lab-title { display: none; }
  .lab-options { justify-self: start; }
}

@media (max-width: 660px) {
  .lab-toolbar { padding: 8px; gap: 8px; }
  .lab-options button { padding: 0 9px; }
  .lab-options button span { display: none; }
  .lab-actions a { display: none; }
  .lab-note { bottom: 10px; right: 10px; width: calc(100% - 20px); }
}

@media (prefers-reduced-motion: reduce) {
  .lab-options button { transition-duration: 0.01ms; }
}
</style>
