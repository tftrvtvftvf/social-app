<template>
  <div id="app">
    <!-- 顶部导航 -->
    <div class="nav">
      <button 
        v-for="tab in tabs" 
        :key="tab.id"
        @click="currentTab = tab.id"
        :class="{ active: currentTab === tab.id }"
      >
        {{ tab.icon }} {{ tab.name }}
      </button>
    </div>

    <!-- 加载中 -->
    <div v-if="loading" class="loading">⏳ 加载中...</div>

    <!-- 首页 -->
    <div v-if="!loading && currentTab === 'home'" class="home">
      <div v-if="posts.length === 0" class="empty">
        📝 还没有帖子，快去发布吧
      </div>
      <div v-for="post in posts" :key="post.id" class="post-card">
        <div class="user-info">
          <div class="avatar">{{ post.username[0] }}</div>
          <div>
            <div class="username">{{ post.username }}</div>
            <div class="time">{{ post.time }}</div>
          </div>
        </div>
        <p class="content">{{ post.content }}</p>
        <button @click="toggleLike(post.id)" class="like-btn">
          {{ post.liked ? '❤️' : '🤍' }} {{ post.likes }}
        </button>
      </div>
    </div>

    <!-- 发布页 -->
    <div v-if="currentTab === 'publish'" class="publish">
      <textarea 
        v-model="newPost"
        placeholder="分享你的想法..."
        maxlength="200"
        rows="5"
      ></textarea>
      <div class="char-count">{{ newPost.length }}/200</div>
      <div v-if="publishError" class="error">{{ publishError }}</div>
      <button 
        @click="publish"
        class="publish-btn"
        :disabled="!newPost.trim() || publishing"
      >
        {{ publishing ? '发布中...' : '发布' }}
      </button>
      <div v-if="showSuccess" class="success">✅ 发布成功！</div>
    </div>

    <!-- 个人主页 -->
    <div v-if="currentTab === 'profile'" class="profile">
      <div class="profile-header">
        <div class="big-avatar">{{ username[0] }}</div>
        <h2>{{ username }}</h2>
        <p>已发布 {{ myPosts.length }} 条内容</p>
      </div>
      <div v-if="myPosts.length === 0" class="empty">
        还没有发布过内容
      </div>
      <div v-for="post in myPosts" :key="post.id" class="post-card">
        <p class="content">{{ post.content }}</p>
        <div class="time">{{ post.time }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const currentTab = ref('home')
const tabs = [
  { id: 'home', name: '首页', icon: '🏠' },
  { id: 'publish', name: '发布', icon: '✏️' },
  { id: 'profile', name: '我的', icon: '👤' }
]

const username = ref('我的名字')
const API = 'http://localhost:3000/posts'

const posts = ref([])
const loading = ref(false)

// 获取帖子列表
const fetchPosts = async () => {
  loading.value = true
  try {
    const res = await fetch(API)
    posts.value = await res.json()
  } catch (error) {
    console.error('获取帖子失败:', error)
  } finally {
    loading.value = false
  }
}

fetchPosts()

// 发布功能
const newPost = ref('')
const showSuccess = ref(false)
const publishing = ref(false)
const publishError = ref('')

const publish = async () => {
  if (!newPost.value.trim()) return
  
  publishing.value = true
  publishError.value = ''
  
  try {
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: username.value,
        content: newPost.value,
        likes: 0,
        liked: false,
        time: '刚刚'
      })
    })
    
    if (res.ok) {
      newPost.value = ''
      showSuccess.value = true
      await fetchPosts()
      setTimeout(() => {
        showSuccess.value = false
        currentTab.value = 'home'
      }, 1000)
    }
  } catch (error) {
    publishError.value = '发布失败，请重试'
  } finally {
    publishing.value = false
  }
}

// 点赞功能
const toggleLike = async (postId) => {
  const post = posts.value.find(p => p.id === postId)
  if (!post) return
  
  const newLiked = !post.liked
  const newLikes = newLiked ? post.likes + 1 : post.likes - 1
  
  try {
    await fetch(`${API}/${postId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ liked: newLiked, likes: newLikes })
    })
    await fetchPosts()
  } catch (error) {
    console.error('点赞失败:', error)
  }
}

const myPosts = computed(() => {
  return posts.value.filter(p => p.username === username.value)
})
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, sans-serif;
  background: #f5f5f5;
}

#app {
  max-width: 500px;
  margin: 0 auto;
  min-height: 100vh;
  background: white;
}

/* 导航栏 */
.nav {
  display: flex;
  justify-content: space-around;
  padding: 12px;
  background: white;
  border-bottom: 1px solid #eee;
  position: sticky;
  top: 0;
  z-index: 10;
}

.nav button {
  background: none;
  border: none;
  padding: 8px 16px;
  font-size: 16px;
  cursor: pointer;
  border-radius: 20px;
  transition: all 0.2s;
}

.nav button:hover {
  background: #f0f0f0;
}

.nav button.active {
  background: #e3f2fd;
  color: #1976d2;
  font-weight: bold;
}

/* 加载状态 */
.loading {
  text-align: center;
  padding: 60px 20px;
  font-size: 16px;
  color: #999;
}

/* 帖子卡片 */
.post-card {
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
  transition: background 0.2s;
}

.post-card:hover {
  background: #fafafa;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.avatar {
  width: 40px;
  height: 40px;
  background: #1976d2;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 16px;
}

.username {
  font-weight: bold;
  margin-bottom: 2px;
}

.time {
  font-size: 12px;
  color: #999;
}

.content {
  margin: 10px 0;
  line-height: 1.6;
  font-size: 15px;
}

.like-btn {
  background: none;
  border: 1px solid #e0e0e0;
  padding: 6px 16px;
  border-radius: 15px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
}

.like-btn:hover {
  background: #fff0f0;
  border-color: #ffcdd2;
}

.like-btn:active {
  transform: scale(0.95);
}

/* 发布页 */
.publish {
  padding: 20px;
}

textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 15px;
  resize: vertical;
  font-family: inherit;
  transition: border-color 0.2s;
}

textarea:focus {
  outline: none;
  border-color: #1976d2;
}

.char-count {
  text-align: right;
  color: #999;
  font-size: 12px;
  margin: 5px 0;
}

.publish-btn {
  width: 100%;
  padding: 12px;
  background: #1976d2;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
  margin-top: 10px;
  transition: background 0.2s;
}

.publish-btn:hover:not(:disabled) {
  background: #1565c0;
}

.publish-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.error {
  background: #fff3f3;
  color: #d32f2f;
  padding: 10px;
  border-radius: 8px;
  margin-top: 10px;
  font-size: 14px;
}

.success {
  background: #4caf50;
  color: white;
  padding: 12px;
  border-radius: 8px;
  text-align: center;
  margin-top: 15px;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 个人主页 */
.profile {
  padding: 20px;
}

.profile-header {
  text-align: center;
  padding: 30px 0;
}

.big-avatar {
  width: 80px;
  height: 80px;
  background: #1976d2;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  font-weight: bold;
  margin: 0 auto 15px;
}

.profile-header h2 {
  margin-bottom: 8px;
  font-size: 22px;
}

.profile-header p {
  color: #999;
  font-size: 14px;
}

.empty {
  text-align: center;
  padding: 60px 20px;
  color: #999;
  font-size: 16px;
}

/* 响应式 */
@media (max-width: 500px) {
  #app {
    max-width: 100%;
  }
}
</style>