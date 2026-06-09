<template>
  <div class="card" :style="{ backgroundColor: bgColor }">
    <div class="icon">{{ icon }}</div>
    <h3>{{ title }}</h3>
    <p>{{ description }}</p>
  </div>
</template>

<script setup>
defineProps({
  icon: String,
  title: String,
  description: String,
  bgColor: {
    type: String,
    default: '#e8f5e9'
  }
})
</script>

<style scoped>
.card {
  padding: 20px;
  border-radius: 8px;
  text-align: center;
}

.icon {
  font-size: 2rem;
  margin-bottom: 10px;
}

h3 {
  margin-bottom: 8px;
  color: #333;
}

p {
  color: #666;
  font-size: 0.9rem;
}
</style>
