<template>
  <div class="header-nav">
    <router-link to="/">首页</router-link>
    <router-link to="/spots">景点</router-link>
    <router-link to="/foods">美食</router-link>
    <router-link to="/homestays">民宿</router-link>
    <router-link to="/routes">路线</router-link>
    <router-link to="/cultures">文化</router-link>
    <router-link to="/news">资讯</router-link>
  </div>
</template>

<script setup>
</script>

<style scoped>
.header-nav {
  display: flex;
  gap: 20px;
  padding: 10px 20px;
  background: white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.header-nav a {
  color: #333;
  padding: 8px 16px;
  border-radius: 4px;
}

.header-nav a:hover,
.header-nav a.router-link-active {
  background: #e8f5e9;
  color: #2e7d32;
}
</style>
