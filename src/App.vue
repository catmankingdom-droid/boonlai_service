<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import HelloWorld from './components/HelloWorld.vue'

/*const currentUser = ref(null) v-if="currentUser != null"  <div v-else class="">
    <RouterLink to="/userregister">Register</RouterLink>
    <RouterLink to="/userlogin">Login</RouterLink>
    <RouterView />
  </div>*/
</script>

<template>

  <header>





    <div class="wrapper h-full self-center">

      <!-- <img alt="Vue logo" class="logo" src="@/assets/logo.svg" width="125" height="125" /> -->



      <nav>

        <RouterLink to="/repairform">เพิ่มการรับการซ่อม</RouterLink>

      </nav>

      <nav>

        <RouterLink to="/customerlist">รายชื่อลูกค้า</RouterLink>

        <RouterLink to="/addcustomer">เพิ่มลูกค้า</RouterLink>

      </nav>

      <nav>

        <RouterLink to="/carlist">รายชื่อรถที่มาเข้ารับบริการ</RouterLink>

        <RouterLink to="/addcar">เพิ่มรายชื่อรถ</RouterLink>

      </nav>

      <nav>

        <RouterLink to="/partlist">คลังอุปกรณ์</RouterLink>

        <RouterLink to="/addpart">เพิ่มอะไหล่</RouterLink>

      </nav>

      <nav>

        <RouterLink to="/">แสดงรายรับรายจ่าย</RouterLink>

      </nav>

      <nav>

        <RouterLink to="/userregister">Register</RouterLink>

        <RouterLink to="/userlogin">Login</RouterLink>

        <RouterLink to="/userstatus">User Status</RouterLink>



      </nav>

    </div>

  </header>



  <RouterView />



</template>

<style scoped>
/*   <template v-if="currentUser!=null">
 <template v-else>
  <header>


    <div class="wrapper h-full self-center">
      <!-- <img alt="Vue logo" class="logo" src="@/assets/logo.svg" width="125" height="125" /> -->

      <nav>
        <RouterLink to="/repairform">เพิ่มการรับการซ่อม</RouterLink>
      </nav>
      <nav>
        <RouterLink to="/customerlist">รายชื่อลูกค้า</RouterLink>
        <RouterLink to="/addcustomer">เพิ่มลูกค้า</RouterLink>
      </nav>
      <nav>
        <RouterLink to="/carlist">รายชื่อรถที่มาเข้ารับบริการ</RouterLink>
        <RouterLink to="/addcar">เพิ่มรายชื่อรถ</RouterLink>
      </nav>
      <nav>
        <RouterLink to="/partlist">คลังอุปกรณ์</RouterLink>
        <RouterLink to="/addpart">เพิ่มอะไหล่</RouterLink>
      </nav>
      <nav>
        <RouterLink to="/">แสดงรายรับรายจ่าย</RouterLink>
      </nav>
      <nav>

        <RouterLink to="/userstatus">User Status</RouterLink>
        <RouterLink to="/userregister">Register</RouterLink>
        <RouterLink to="/userlogin">Login</RouterLink>
      </nav>
    </div>
  </header>

  <RouterView />

</template>      */
header {
  line-height: 1.5;
  max-height: 300vh;
  border-right: 2px solid #000000;
  /*สร้างเส้นขอบสีดำหนา 2px ทางฝั่งขวา*/
  min-height: 100vh;
  /* ยืดเส้นกั้นให้ยาวลงมาสุดขอบล่างหน้าจอ */
  /*padding-right: 1.5rem;*/
  /* เว้นระยะห่างด้านขวาไม่ให้ข้อความชิดเส้นเกินไป */
}

.logo {
  display: block;
  margin: 0 auto 2rem;
}

nav {
  width: 100%;
  font-size: 80%;
  text-align: center;
  margin-top: 2rem;
}

nav a.router-link-exact-active {
  color: var(--color-text);
}

nav a.router-link-exact-active:hover {
  background-color: transparent;
}

nav a {
  display: inline-block;
  padding: 0 1rem;
  border-left: 1px solid var(--color-border);
}

nav a:first-of-type {
  border: 0;
}

@media (min-width: 1024px) {
  header {
    display: flex;
    place-items: center;
    /*padding-right: calc(var(--section-gap) / 2);*/
  }

  .logo {
    margin: 0 2rem 0 0;
  }

  header .wrapper {
    display: flex;
    place-items: flex-start;
    flex-wrap: wrap;
  }

  nav {
    text-align: left;
    margin-left: -1rem;
    font-size: 1rem;

    padding: 1rem 0;
    margin-top: 1rem;
  }
}
</style>
