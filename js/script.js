// ====== 数据持久化（localStorage）======
function getPosts() {
  let data = localStorage.getItem("posts");
  return data ? JSON.parse(data) : [];
}
function savePosts(arr) {
  localStorage.setItem("posts", JSON.stringify(arr));
}
function getLoginUser() {
  return localStorage.getItem("loginUser") || "";
}
function setLoginUser(name) {
  if (name) localStorage.setItem("loginUser", name);
  else localStorage.removeItem("loginUser");
}

// ====== 登录/登出逻辑 ======
function loginCheck() {
  let user = getLoginUser();
  let navLogin = document.querySelector('.nav a[href="login.html"]');
  if (navLogin) {
    if (user) {
      navLogin.innerText = "退出 (" + user + ")";
      navLogin.href = "javascript:;";
      navLogin.onclick = function () {
        doLogout();
      };
    } else {
      navLogin.innerText = "登录";
      navLogin.href = "login.html";
      navLogin.onclick = null;
    }
  }
}
function doLogin() {
  let user = document.getElementById("username").value.trim();
  let pwd = document.getElementById("pwd").value.trim();
  if (!user || !pwd) {
    alert("用户名和密码不能为空");
    return;
  }
  setLoginUser(user);
  alert("登录成功！");
  window.location.href = "index.html";
}
function doLogout() {
  setLoginUser("");
  alert("已退出登录");
  window.location.href = "index.html";
}

// 全局存储上传的图片Base64
let uploadImg = "";

// ====== 图片预览逻辑 ======
function previewImage(file) {
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    alert("请选择图片文件！");
    return;
  }
  if (file.size > 2 * 1024 * 1024) {
    alert("图片不能超过 2MB！");
    return;
  }

  const reader = new FileReader();
  reader.onload = function (e) {
    uploadImg = e.target.result;
    const previewBox = document.getElementById("img-preview");
    previewBox.innerHTML = `<img src="${uploadImg}" style="max-width:200px;max-height:200px;border-radius:8px;">`;
  };
  reader.readAsDataURL(file);
}

// ====== 发布内容逻辑 ======
function checkForm() {
  let user = getLoginUser();
  if (!user) {
    alert("请先登录再发布");
    return false;
  }
  let title = document.getElementById("title").value.trim();
  let content = document.getElementById("content").value.trim();
  let err = document.getElementById("error");
  if (!title || !content) {
    err.style.display = "block";
    err.innerText = "标题和内容不能为空";
    return false;
  }
  err.style.display = "none";

  let posts = getPosts();
  let newPost = {
    id: Date.now(),
    title,
    content,
    author: user,
    img: uploadImg,
    like: 0,
    liked: false,
    comments: []
  };
  posts.unshift(newPost);
  savePosts(posts);

  document.getElementById("title").value = "";
  document.getElementById("content").value = "";
  document.getElementById("img-file").value = "";
  document.getElementById("img-preview").innerHTML = "";
  uploadImg = "";

  alert("发布成功！");
  window.location.href = "index.html";
  return false;
}

// ====== 删除帖子（登录后可删除任意内容）======
function delPost(id) {
  let user = getLoginUser();
  if (!user) {
    alert("请先登录");
    return;
  }
  if (!confirm("确定删除这条内容？删除后无法恢复！")) return;
  let posts = getPosts().filter(p => p.id !== id);
  savePosts(posts);
  renderPosts();
}

// ====== 首页渲染动态流（全部显示删除按钮）======
function renderPosts() {
  let list = document.getElementById("post-list");
  if (!list) return;
  let posts = getPosts();
  let currUser = getLoginUser();
  if (posts.length === 0) {
    list.innerHTML = "<p style='text-align:center;color:#999;'>暂无动态，快去发布第一条吧！</p>";
    return;
  }
  list.innerHTML = "";
  posts.forEach(post => {
    const authorName = post.author || "匿名用户";
    let imgHtml = "";
    if (post.img) {
      imgHtml = `<div style="margin:10px 0;"><img src="${post.img}" style="max-width:100%;border-radius:8px;"></div>`;
    }
    // 登录后所有帖子都显示删除按钮
    let delBtn = "";
    if (currUser) {
      delBtn = `<button onclick="delPost(${post.id})" style="border:none;background:#ff4444;color:#fff;padding:8px 16px;border-radius:6px;cursor:pointer;font-size:14px;">🗑 删除</button>`;
    }

    let card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <h3>${post.title}</h3>
      <p>${post.content}</p>
      ${imgHtml}
      <p style="color:#888;font-size:13px;">作者：${authorName}</p>
      <div style="margin-top:12px;display:flex;align-items:center;gap:16px;flex-wrap:wrap;">
        <button onclick="likePost(${post.id})" style="border:none;background:${post.liked?'#e74c3c':'#eee'};color:${post.liked?'#fff':'#333'};padding:8px 16px;border-radius:6px;cursor:pointer;font-size:14px;">
          ❤ 点赞（<span id="like-num-${post.id}">${post.like}</span>）
        </button>
        <button onclick="toggleComment(${post.id})" style="border:none;background:#eee;padding:8px 16px;border-radius:6px;cursor:pointer;font-size:14px;">
          💬 评论
        </button>
        ${delBtn}
      </div>
      <div id="comment-box-${post.id}" style="margin-top:10px;display:none;">
        <input type="text" id="comment-input-${post.id}" placeholder="写评论..." style="width:70%;padding:8px;border:1px solid #ddd;border-radius:6px;">
        <button onclick="addComment(${post.id})" style="padding:8px 16px;border:none;background:#3b82f6;color:#fff;border-radius:6px;cursor:pointer;font-size:14px;">发送</button>
        <div id="comment-list-${post.id}" style="margin-top:8px;font-size:14px;"></div>
      </div>
    `;
    list.appendChild(card);
  });
}

// ====== 点赞逻辑 ======
function likePost(id) {
  let user = getLoginUser();
  if (!user) {
    alert("请先登录");
    return;
  }
  let posts = getPosts();
  let idx = posts.findIndex(p => p.id === id);
  if (idx === -1) return;

  if (posts[idx].like < 0) posts[idx].like = 0;
  if (posts[idx].liked) {
    posts[idx].like--;
    posts[idx].liked = false;
  } else {
    posts[idx].like++;
    posts[idx].liked = true;
  }
  if (posts[idx].like < 0) posts[idx].like = 0;

  savePosts(posts);
  renderPosts();
}

// ====== 评论展开/收起 ======
function toggleComment(id) {
  let box = document.getElementById("comment-box-" + id);
  if (!box) return;
  if (box.style.display === "none" || box.style.display === "") {
    box.style.display = "block";
    renderComment(id);
  } else {
    box.style.display = "none";
  }
}

// ====== 渲染评论 ======
function renderComment(id) {
  let posts = getPosts();
  let idx = posts.findIndex(p => p.id === id);
  if (idx === -1) return;
  let list = document.getElementById("comment-list-" + id);
  if (!list) return;
  list.innerHTML = "";
  posts[idx].comments.forEach(cm => {
    const commentUser = cm.user || "匿名用户";
    const commentText = cm.text || "";
    let div = document.createElement("div");
    div.style.marginBottom = "4px";
    div.innerHTML = `<b>${commentUser}</b>：${commentText}`;
    list.appendChild(div);
  });
}

// ====== 发评论逻辑 ======
function addComment(id) {
  let user = getLoginUser();
  if (!user) {
    alert("请先登录");
    return;
  }
  let input = document.getElementById("comment-input-" + id);
  if (!input) return;
  let text = input.value.trim();
  if (!text) return;

  let posts = getPosts();
  let idx = posts.findIndex(p => p.id === id);
  if (idx === -1) return;

  posts[idx].comments.push({ user, text });
  savePosts(posts);
  input.value = "";
  renderComment(id);
}

// ====== 个人中心：渲染资料、统计、我的作品 ======
function renderMyPosts() {
  let user = getLoginUser();
  const nameDom = document.getElementById("my-name");
  const avatarDom = document.getElementById("user-avatar");
  const postDom = document.getElementById("total-post");
  const likeDom = document.getElementById("total-like");
  const commentDom = document.getElementById("total-comment");
  const listDom = document.getElementById("my-posts");

  if (!user) {
    nameDom.innerText = "未登录";
    avatarDom.innerText = "未";
    postDom.innerText = "0";
    likeDom.innerText = "0";
    commentDom.innerText = "0";
    listDom.innerHTML = '<p style="text-align:center;color:#999;padding:20px;">请先登录查看个人内容</p>';
    return;
  }

  nameDom.innerText = user;
  avatarDom.innerText = user.charAt(0);

  let myPosts = getPosts().filter(p => p.author === user);
  let totalLike = 0;
  let totalComment = 0;

  myPosts.forEach(item => {
    if (item.like < 0) item.like = 0;
    totalLike += item.like;
    totalComment += item.comments.length;
  });

  postDom.innerText = myPosts.length;
  likeDom.innerText = totalLike;
  commentDom.innerText = totalComment;

  if (myPosts.length === 0) {
    listDom.innerHTML = '<p style="text-align:center;color:#999;padding:20px;">你还没有发布作品，快去分享吧！</p>';
  } else {
    listDom.innerHTML = "";
    myPosts.forEach(p => {
      let imgHtml = "";
      if (p.img) {
        imgHtml = `<div style="margin:10px 0;"><img src="${p.img}" style="max-width:100%;border-radius:8px;"></div>`;
      }
      listDom.innerHTML += `
        <div class="card">
          <h3>${p.title}</h3>
          <p>${p.content}</p>
          ${imgHtml}
          <p style="color:#888;font-size:13px;margin-top:8px;">
            获赞 ${p.like} &nbsp;|&nbsp; 评论 ${p.comments.length}
          </p>
          <button onclick="delPost(${p.id})" style="margin-top:8px;border:none;background:#ff4444;color:#fff;padding:6px 12px;border-radius:6px;cursor:pointer;">🗑 删除此条</button>
        </div>
      `;
    });
  }
}

// ====== 页面加载统一执行 ======
window.onload = function () {
  loginCheck();
  if (document.getElementById("post-list")) {
    renderPosts();
  }
  if (document.getElementById("my-posts")) {
    renderMyPosts();
  }
  let loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.onsubmit = function (e) {
      e.preventDefault();
      doLogin();
    };
  }
};