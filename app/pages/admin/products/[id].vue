<script setup lang="ts">
import { ChevronLeft, Save, Plus, Trash2, Image as ImageIcon, Video, X } from 'lucide-vue-next';

const route = useRoute();
const router = useRouter();
const productId = route.params.id;
const isNew = productId === 'new';

const form = ref({
  title: '',
  franchise: '',
  category: '',
  price: 0,
  description: '',
  imageUrl: '',
  gallery: [] as { type: 'image' | 'video', url: string }[],
  variants: [] as { id?: number, variantName: string, stock: number }[]
});

const loading = ref(false);

// Load existing data if not new
if (!isNew) {
  const { data: product } = await useFetch(`/api/merch/${productId}`);
  if (product.value) {
    form.value = {
      title: product.value.title,
      franchise: product.value.franchise,
      category: product.value.category,
      price: product.value.price,
      description: product.value.description,
      imageUrl: product.value.imageUrl,
      gallery: product.value.gallery || [],
      variants: product.value.variants.map((v: any) => ({
        id: v.id,
        variantName: v.variantName,
        stock: v.stock
      }))
    };
  } else {
    // Product not found
    router.push('/admin/products');
  }
}

const addVariant = () => {
  form.value.variants.push({ variantName: '', stock: 0 });
};

const removeVariant = (index: number) => {
  form.value.variants.splice(index, 1);
};

const addGalleryImage = () => {
  const url = prompt('Введите URL изображения:');
  if (url) {
    form.value.gallery.push({ type: 'image', url });
  }
};

const addGalleryVideo = () => {
  const url = prompt('Введите HTML-код iframe видео (например, с YouTube):');
  if (url) {
    form.value.gallery.push({ type: 'video', url });
  }
};

const removeGalleryItem = (index: number) => {
  form.value.gallery.splice(index, 1);
};

const saveProduct = async () => {
  if (!form.value.title || !form.value.franchise || !form.value.category || form.value.price === undefined || !form.value.description || !form.value.imageUrl) {
    alert('Пожалуйста, заполните все обязательные поля');
    return;
  }

  loading.value = true;
  try {
    if (isNew) {
      await $fetch('/api/admin/products/index', {
        method: 'POST',
        body: form.value
      });
    } else {
      await $fetch(`/api/admin/products/${productId}`, {
        method: 'PATCH',
        body: form.value
      });
    }
    router.push('/admin/products');
  } catch (error) {
    alert('Ошибка при сохранении товара');
    console.error(error);
  } finally {
    loading.value = false;
  }
};

const categories = ['figure', 'apparel', 'accessories'];
</script>

<template>
  <div class="py-12 bg-black min-h-screen">
    <div class="container mx-auto px-4 max-w-4xl">

      <!-- Header -->
      <NuxtLink to="/admin/products" class="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-zinc-500 hover:text-white transition-colors mb-8">
        <ChevronLeft :size="16" /> Вернуться к списку
      </NuxtLink>

      <div class="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12 border-b-4 border-white pb-8">
        <div class="space-y-2">
          <h1 class="text-4xl md:text-6xl font-black uppercase tracking-tighter italic">
            {{ isNew ? 'Новый' : 'Редактор' }} <span class="text-[#00FF9C]">Артефакт{{ isNew ? 'а' : 'а' }}</span>
          </h1>
        </div>
        <button @click="saveProduct" :disabled="loading" class="btn-neo py-3 px-8 text-sm flex items-center gap-2">
          <Save :size="16" />
          {{ loading ? 'Сохранение...' : 'Сохранить' }}
        </button>
      </div>

      <div class="space-y-12">
        <!-- Базовая информация -->
        <div class="border-2 border-white bg-[#121212] p-6 space-y-6">
          <h2 class="text-xl font-black uppercase tracking-widest italic text-[#00FF9C] border-b-2 border-white/10 pb-4">Базовая информация</h2>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="space-y-2">
              <label class="text-[10px] font-black uppercase tracking-widest text-zinc-500">Название *</label>
              <input v-model="form.title" type="text" class="w-full bg-black border-2 border-white/20 p-3 text-white focus:border-[#00FF9C] focus:outline-none transition-colors" placeholder="Сатору Годжо: Hollow Purple Ver." required />
            </div>

            <div class="space-y-2">
              <label class="text-[10px] font-black uppercase tracking-widest text-zinc-500">Цена (₽) *</label>
              <input v-model="form.price" type="number" class="w-full bg-black border-2 border-white/20 p-3 text-white focus:border-[#00FF9C] focus:outline-none transition-colors" required />
            </div>

            <div class="space-y-2">
              <label class="text-[10px] font-black uppercase tracking-widest text-zinc-500">Франшиза *</label>
              <input v-model="form.franchise" type="text" class="w-full bg-black border-2 border-white/20 p-3 text-white focus:border-[#00FF9C] focus:outline-none transition-colors" placeholder="Магическая Битва" required />
            </div>

            <div class="space-y-2">
              <label class="text-[10px] font-black uppercase tracking-widest text-zinc-500">Категория *</label>
              <select v-model="form.category" class="w-full bg-black border-2 border-white/20 p-3 text-white focus:border-[#00FF9C] focus:outline-none transition-colors uppercase text-sm" required>
                <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
              </select>
            </div>
          </div>

          <div class="space-y-2">
            <label class="text-[10px] font-black uppercase tracking-widest text-zinc-500">Описание *</label>
            <textarea v-model="form.description" rows="4" class="w-full bg-black border-2 border-white/20 p-3 text-white focus:border-[#00FF9C] focus:outline-none transition-colors" required></textarea>
          </div>

          <div class="space-y-2">
            <label class="text-[10px] font-black uppercase tracking-widest text-zinc-500">URL главного фото *</label>
            <input v-model="form.imageUrl" type="text" class="w-full bg-black border-2 border-white/20 p-3 text-white focus:border-[#00FF9C] focus:outline-none transition-colors" placeholder="/images/gojo.png" required />
            <div v-if="form.imageUrl" class="mt-4">
              <img :src="form.imageUrl" class="w-32 h-32 object-cover border-2 border-white" alt="Preview" />
            </div>
          </div>
        </div>

        <!-- Галерея (Медиа) -->
        <div class="border-2 border-white bg-[#121212] p-6 space-y-6">
          <div class="flex items-center justify-between border-b-2 border-white/10 pb-4">
            <h2 class="text-xl font-black uppercase tracking-widest italic text-[#00FF9C]">Галерея медиа</h2>
            <div class="flex gap-2">
                <button @click="addGalleryImage" class="p-2 text-xs bg-white/5 border border-white/20 hover:bg-white hover:text-black transition-colors flex items-center gap-2">
                    <ImageIcon :size="14" /> Добавить фото
                </button>
                <button @click="addGalleryVideo" class="p-2 text-xs bg-white/5 border border-white/20 hover:bg-white hover:text-black transition-colors flex items-center gap-2">
                    <Video :size="14" /> Добавить видео (iframe)
                </button>
            </div>
          </div>

          <div v-if="form.gallery.length === 0" class="text-center py-8 text-zinc-500 text-xs font-black uppercase tracking-widest border-2 border-dashed border-white/10">
            Галерея пуста
          </div>

          <div v-else class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div v-for="(item, index) in form.gallery" :key="index" class="relative group aspect-square border-2 border-white bg-black">
              <div v-if="item.type === 'image'" class="w-full h-full">
                  <img :src="item.url" class="w-full h-full object-cover" />
              </div>
              <div v-else-if="item.type === 'video'" class="w-full h-full overflow-hidden flex items-center justify-center bg-zinc-900 pointer-events-none">
                  <div class="w-full h-full scale-150 origin-center" v-html="item.url"></div>
                  <div class="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <Video :size="32" class="text-white/50" />
                  </div>
              </div>

              <div class="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button @click="removeGalleryItem(index)" class="p-3 bg-red-500 text-white hover:bg-red-600 rounded-full transition-transform hover:scale-110">
                  <Trash2 :size="16" />
                </button>
              </div>
              <div class="absolute top-2 left-2 bg-black px-2 py-1 text-[8px] font-black uppercase tracking-widest border border-white">
                  {{ item.type === 'image' ? 'Фото' : 'Видео' }}
              </div>
            </div>
          </div>
        </div>

        <!-- Варианты товара -->
        <div class="border-2 border-white bg-[#121212] p-6 space-y-6">
          <div class="flex items-center justify-between border-b-2 border-white/10 pb-4">
            <h2 class="text-xl font-black uppercase tracking-widest italic text-[#00FF9C]">Протоколы (Варианты)</h2>
            <button @click="addVariant" class="px-4 py-2 text-[10px] font-black uppercase bg-white text-black hover:bg-[#00FF9C] transition-colors flex items-center gap-2">
              <Plus :size="14" /> Добавить протокол
            </button>
          </div>

          <div v-if="form.variants.length === 0" class="text-center py-8 text-zinc-500 text-xs font-black uppercase tracking-widest border-2 border-dashed border-white/10">
            У товара нет вариантов. Добавьте хотя бы один.
          </div>

          <div class="space-y-4">
            <div v-for="(variant, index) in form.variants" :key="index" class="flex items-center gap-4 bg-white/5 p-4 border border-white/10">
              <div class="flex-grow space-y-2">
                <label class="text-[10px] font-black uppercase tracking-widest text-zinc-500">Название (например: 1/7 Scale, XL) *</label>
                <input v-model="variant.variantName" type="text" class="w-full bg-black border border-white/20 p-2 text-white focus:border-[#00FF9C] focus:outline-none transition-colors text-sm" required />
              </div>
              <div class="w-32 space-y-2">
                <label class="text-[10px] font-black uppercase tracking-widest text-zinc-500">Остаток *</label>
                <input v-model="variant.stock" type="number" class="w-full bg-black border border-white/20 p-2 text-white focus:border-[#00FF9C] focus:outline-none transition-colors text-sm" required />
              </div>
              <button @click="removeVariant(index)" class="mt-6 p-3 text-zinc-500 hover:text-red-500 hover:bg-white/10 transition-colors">
                <X :size="20" />
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<style scoped>
/* Scoped styles */
</style>
