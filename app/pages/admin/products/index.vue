<script setup lang="ts">
import { ShieldCheck, Plus, Edit2, Trash2, Box, Package } from 'lucide-vue-next';

const { data: products, pending, refresh } = await useFetch('/api/admin/products');

const deleting = ref<number | null>(null);

const deleteProduct = async (id: number) => {
  if (!confirm('Вы уверены, что хотите удалить этот товар?')) return;

  deleting.value = id;
  try {
    await $fetch(`/api/admin/products/${id}`, {
      method: 'DELETE'
    });
    await refresh();
  } catch (error) {
    alert('Ошибка при удалении товара');
  } finally {
    deleting.value = null;
  }
};
</script>

<template>
  <div class="py-12 bg-black min-h-screen">
    <div class="container mx-auto px-4">

      <!-- Header -->
      <div class="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12 border-b-4 border-white pb-8">
        <div class="space-y-2">
          <div class="flex items-center gap-2 text-[#00FF9C] font-black text-xs uppercase tracking-[0.3em]">
            <Package :size="16" />
            База Артефактов
          </div>
          <h1 class="text-6xl font-black uppercase tracking-tighter italic">Управление <span class="text-[#00FF9C]">Мерчем</span></h1>
        </div>
        <div class="flex gap-4">
            <NuxtLink to="/admin" class="btn-neo py-2 px-4 text-xs bg-transparent text-white border-white/20 hover:border-white">
              Назад в командный центр
            </NuxtLink>
            <NuxtLink to="/admin/products/new" class="btn-neo py-2 px-4 text-xs flex items-center gap-2">
              <Plus :size="14" />
              Добавить артефакт
            </NuxtLink>
        </div>
      </div>

      <!-- Products Table -->
      <div class="border-2 border-white bg-[#121212] overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-white/5 border-b-2 border-white">
                <th class="p-4 text-[10px] font-black uppercase tracking-widest text-zinc-500 italic w-16">ID</th>
                <th class="p-4 text-[10px] font-black uppercase tracking-widest text-zinc-500 italic">Название</th>
                <th class="p-4 text-[10px] font-black uppercase tracking-widest text-zinc-500 italic">Франшиза / Категория</th>
                <th class="p-4 text-[10px] font-black uppercase tracking-widest text-zinc-500 italic">Цена</th>
                <th class="p-4 text-[10px] font-black uppercase tracking-widest text-zinc-500 italic">Варианты</th>
                <th class="p-4 text-[10px] font-black uppercase tracking-widest text-zinc-500 italic text-right">Действия</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-white/5">
              <tr v-for="product in products" :key="product.id" class="hover:bg-white/[0.02] transition-colors group">
                <td class="p-4 font-black text-xs">#{{ product.id }}</td>
                <td class="p-4">
                  <div class="flex items-center gap-3">
                    <img :src="product.imageUrl" class="w-10 h-10 object-cover border border-white/20" :alt="product.title" />
                    <span class="text-xs font-black uppercase leading-tight">{{ product.title }}</span>
                  </div>
                </td>
                <td class="p-4">
                  <div class="space-y-1">
                    <p class="text-[10px] font-bold text-[#00FF9C] uppercase tracking-tighter">{{ product.franchise }}</p>
                    <p class="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">{{ product.category }}</p>
                  </div>
                </td>
                <td class="p-4 font-black text-white text-xs italic">{{ product.price.toLocaleString() }} ₽</td>
                <td class="p-4">
                   <div class="flex flex-wrap gap-1">
                    <div v-for="variant in product.variants" :key="variant.id" class="text-[9px] font-black bg-white/5 px-2 py-0.5 border border-white/10 uppercase">
                      {{ variant.variantName }} <span :class="variant.stock > 0 ? 'text-[#00FF9C]' : 'text-red-500'">({{ variant.stock }})</span>
                    </div>
                  </div>
                </td>
                <td class="p-4 text-right">
                    <div class="flex items-center justify-end gap-2">
                        <NuxtLink :to="`/admin/products/${product.id}`" class="p-2 border border-white/20 hover:bg-white hover:text-black transition-colors" title="Редактировать">
                            <Edit2 :size="14" />
                        </NuxtLink>
                        <button
                            @click="deleteProduct(product.id)"
                            :disabled="deleting === product.id"
                            class="p-2 border border-white/20 hover:bg-red-500 hover:border-red-500 hover:text-white transition-colors disabled:opacity-50"
                            title="Удалить"
                        >
                            <Trash2 :size="14" />
                        </button>
                    </div>
                </td>
              </tr>
              <tr v-if="pending" class="py-20">
                <td colspan="6" class="p-12 text-center text-zinc-500 font-black uppercase tracking-widest italic opacity-50 animate-pulse">
                  Загрузка данных...
                </td>
              </tr>
              <tr v-else-if="products?.length === 0" class="py-20">
                <td colspan="6" class="p-12 text-center text-zinc-500 font-black uppercase tracking-widest italic opacity-20">
                  База данных пуста.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>
  </div>
</template>
