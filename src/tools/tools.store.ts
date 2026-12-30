import { type MaybeRef, get } from '@vueuse/core';
import { defineStore } from 'pinia';
import type { Ref } from 'vue';
import * as _ from 'es-toolkit/compat';
import type { Tool, ToolCategory, ToolWithCategory } from './tools.types';
import { getCategoryKey, getFormerCategory } from './tool-categories';
import { tools as allTools } from './index';
import { useITStorage } from '@/composable/queryParams';

import { getCurrentLocale, hasTranslation, translate as t } from '@/plugins/i18n.plugin';

function translateIfAvailable(key: string) {
  return hasTranslation(key) ? t(key) : undefined;
}

function translateCategory(category: string) {
  return t(`tools.categories.${getCategoryKey(category)}`, category);
}

export const useToolStore = defineStore('tools', () => {
  const favoriteToolsName = useITStorage('favoriteToolsName', []) as Ref<string[]>;

  const tools = computed(() =>
    allTools.map((tool) => {
      const toolI18nKey = tool.path.replace(/\//g, '');
      const category = tool.category || 'Development';
      const formerCategory = getFormerCategory(tool);
      const name = t(`tools.${toolI18nKey}.title`, tool.name);

      return {
        ...tool,
        path: tool.path,
        name,
        menuName: translateIfAvailable(`tools.${toolI18nKey}.menuTitle`) ?? name,
        description: t(`tools.${toolI18nKey}.description`, tool.description),
        category: translateCategory(category),
        // Tools are also found by their group, and by the names from before the menu was reorganized
        keywords: _.uniq(
          _.compact([
            ...(tool.keywords ?? []),
            category,
            translateCategory(category),
            formerCategory,
            formerCategory && translateCategory(formerCategory),
            translateIfAvailable(`tools.${toolI18nKey}.formerTitle`),
          ]),
        ),
      };
    }),
  );

  const toolsByCategory = computed<ToolCategory[]>(() => {
    const { compare } = new Intl.Collator(getCurrentLocale());
    const menuNames = new Map(tools.value.map(({ path, menuName }) => [path, menuName]));
    const orderedTools = tools.value
      .map((tool) => {
        const previousName = menuNames.get(tool.listedAfter ?? '');
        return {
          ...tool,
          name: tool.menuName,
          sortName: previousName ?? tool.menuName,
          isAfter: Number(!!previousName),
        };
      })
      .sort(
        (a, b) =>
          compare(a.category, b.category) ||
          compare(a.sortName, b.sortName) ||
          a.isAfter - b.isAfter ||
          compare(a.name, b.name),
      );
    return Object.entries(_.groupBy(orderedTools, (tool) => tool.category)).map(([name, components]) => ({
      name,
      components,
    }));
  });

  const favoriteTools = computed(() => {
    return favoriteToolsName.value
      .map((favoriteName) => tools.value.find(({ name, path }) => name === favoriteName || path === favoriteName))
      .filter(Boolean) as ToolWithCategory[]; // cast because .filter(Boolean) does not remove undefined from type
  });

  return {
    tools,
    favoriteTools,
    toolsByCategory,
    favoriteToolsName,
    newTools: computed(() => tools.value.filter(({ isNew }) => isNew)),

    addToolToFavorites({ tool }: { tool: MaybeRef<Tool> }) {
      const toolPath = get(tool).path;
      if (toolPath) {
        favoriteToolsName.value.push(toolPath);
      }
    },

    removeToolFromFavorites({ tool }: { tool: MaybeRef<Tool> }) {
      favoriteToolsName.value = favoriteToolsName.value.filter(
        (name) => get(tool).name !== name && get(tool).path !== name,
      );
      favoriteToolsName.value = favoriteToolsName.value.filter(
        (name) => get(tool).name !== name && get(tool).path !== name,
      );
    },

    isToolFavorite({ tool }: { tool: MaybeRef<Tool> }) {
      return favoriteToolsName.value.includes(get(tool).name) || favoriteToolsName.value.includes(get(tool).path);
    },

    updateFavoriteTools(newOrder: ToolWithCategory[]) {
      favoriteToolsName.value = newOrder.map((tool) => tool.path);
    },
  };
});
