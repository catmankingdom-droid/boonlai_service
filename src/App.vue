<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'

const route = useRoute()

const ROUTE_TITLES: Record<string, string> = {
  '/': 'ภาพรวม',
  '/repairform': 'ใบซ่อม',
  '/carlist': 'รถยนต์',
  '/customerlist': 'ลูกค้า',
  '/partlist': 'อะไหล่และสินค้า',
}

// ค่านี้จะเปลี่ยนอัตโนมัติทุกครั้งที่ route.path เปลี่ยน
const titleName = computed(() => {
  return ROUTE_TITLES[route.path] ?? ''
})


const getDate = () => {
  const now = new Date()
  const dayList: Array<string> = ["อาทิตย์ที่ ", "จันทร์ที่ ", "อังคารที่ ", "พุธที่ ", "พฤหัสที่ ", "ศุกร์ที่ ", "เสาร์ที่ "]
  const monthList: Array<string> = ["มกราคม ", "กุมภาพันธ์ ", "มีนาคม ", "เมษายน ", "พฤษภาคม ", "มิถุนายน ", "กรกฎาคม ", "สิงหาคม ", "กันยายน ", "ตุลาคม ", "พฤศจิกายน ", "ธันวาคม "]
  return dayList[now.getDay()] + "" + now.getDate() + " " + monthList[now.getMonth()] + (now.getFullYear() + 543)
}


</script>

<template>
  <div class="flex bg-[#f4f6fa] min-h-screen text-sm text-[#202b3c] font-['Prompt',_'Noto_Sans_Thai',_sans-serif]">
    <aside id="sidebar"
      class="flex min-h-screen grow-0 shrink-0 basis-[252px] flex-col bg-[#17243a] px-[17px] pb-4 pt-[25px] text-white max-[760px]:basis-[220px] max-[760px]:px-3">
      <div class="flex items-center gap-[11px] px-[10px] pb-[37px]">
        <div class="grid size-[39px] shrink-0 place-items-center rounded-xl bg-[#4778f2] text-[23px] font-bold">B</div>
        <div>
          <b class="block text-lg tracking-[.2px]">Boonlai Service</b>
          <small class="mt-px block text-[9px] tracking-[1.5px] text-[#91a0b9]">WORKSHOP MANAGER</small>
        </div>
      </div>

      <div class="px-3 pb-3 text-[10px] tracking-[1.2px] text-[#75849e]">เมนูหลัก</div>
      <nav class="grid gap-1.5" aria-label="เมนูหลัก">
        <RouterLink to="/"
          class="flex items-center gap-3 rounded-[9px] border-0 bg-transparent px-[13px] py-3 text-left text-[#b6c1d3] no-underline transition-[background-color,color] duration-200 hover:bg-[#2a3b59] hover:text-white"
          :class="route.path === '/' ? 'bg-[#2a3b59] text-white shadow-[inset_3px_0_#6c92ff]' : ''">
          <span class="w-5 text-center text-base" aria-hidden="true">▦</span> ภาพรวม
        </RouterLink>
        <RouterLink to="/repairform"
          class="flex items-center gap-3 rounded-[9px] border-0 bg-transparent px-[13px] py-3 text-left text-[#b6c1d3] no-underline transition-[background-color,color] duration-200 hover:bg-[#2a3b59] hover:text-white"
          :class="route.path === '/repairform' ? 'bg-[#2a3b59] text-white shadow-[inset_3px_0_#6c92ff]' : ''">
          <span class="w-5 text-center text-base" aria-hidden="true">🔧</span> งานซ่อม
        </RouterLink>

        <div class="grid gap-0.5">
          <RouterLink to="/customerlist"
            class="flex items-center gap-3 rounded-[9px] border-0 bg-transparent px-[13px] py-3 text-left text-[#b6c1d3] no-underline transition-[background-color,color] duration-200 hover:bg-[#2a3b59] hover:text-white"
            :class="['/customerlist', '/addcustomer'].includes(route.path) || route.path.startsWith('/customers/')
              ? 'bg-[#2a3b59] text-white shadow-[inset_3px_0_#6c92ff]'
              : ''">
            <span class="w-5 text-center text-base" aria-hidden="true">♙</span> ลูกค้า
          </RouterLink>
          <!--<RouterLink to="/addcustomer" class="subnav-item">เพิ่มลูกค้า</RouterLink>-->
        </div>

        <div class="grid gap-0.5">
          <RouterLink to="/carlist"
            class="flex items-center gap-3 rounded-[9px] border-0 bg-transparent px-[13px] py-3 text-left text-[#b6c1d3] no-underline transition-[background-color,color] duration-200 hover:bg-[#2a3b59] hover:text-white"
            :class="['/carlist', '/addcar'].includes(route.path) || route.path.startsWith('/vehicle/')
              ? 'bg-[#2a3b59] text-white shadow-[inset_3px_0_#6c92ff]'
              : ''">
            <span class="w-5 text-center text-base" aria-hidden="true">🚘</span> รถยนต์
          </RouterLink>
          <!--<RouterLink to="/addcar" class="subnav-item">เพิ่มรถยนต์</RouterLink>-->
        </div>

        <div class="grid gap-0.5">
          <RouterLink to="/partlist"
            class="flex items-center gap-3 rounded-[9px] border-0 bg-transparent px-[13px] py-3 text-left text-[#b6c1d3] no-underline transition-[background-color,color] duration-200 hover:bg-[#2a3b59] hover:text-white"
            :class="['/partlist', '/addpart'].includes(route.path)
              ? 'bg-[#2a3b59] text-white shadow-[inset_3px_0_#6c92ff]'
              : ''">
            <span class="w-5 text-center text-base" aria-hidden="true">▤</span> อะไหล่และสินค้า
          </RouterLink>
          <!--<RouterLink to="/addpart" class="subnav-item">เพิ่มอะไหล่</RouterLink>-->
        </div>

        <div class="grid gap-0.5">
          <RouterLink to="/partlist"
            class="flex items-center gap-3 rounded-[9px] border-0 bg-transparent px-[13px] py-3 text-left text-[#b6c1d3] no-underline transition-[background-color,color] duration-200 hover:bg-[#2a3b59] hover:text-white"
            :class="['/partlist', '/addpart'].includes(route.path)
              ? 'bg-[#2a3b59] text-white shadow-[inset_3px_0_#6c92ff]'
              : ''">
            <span class="w-5 text-center text-base" aria-hidden="true">▥</span> รายงาน
          </RouterLink>
          <!--<RouterLink to="/addpart" class="subnav-item">เพิ่มอะไหล่</RouterLink>-->
        </div>

        <div class="grid gap-0.5">
          <RouterLink to="/partlist"
            class="flex items-center gap-3 rounded-[9px] border-0 bg-transparent px-[13px] py-3 text-left text-[#b6c1d3] no-underline transition-[background-color,color] duration-200 hover:bg-[#2a3b59] hover:text-white"
            :class="['/partlist', '/addpart'].includes(route.path)
              ? 'bg-[#2a3b59] text-white shadow-[inset_3px_0_#6c92ff]'
              : ''">
            <span class="w-5 text-center text-base" aria-hidden="true">◷</span> ประวัติการแก้ไข
          </RouterLink>
          <!--<RouterLink to="/addpart" class="subnav-item">เพิ่มอะไหล่</RouterLink>-->
        </div>
      </nav>


      <div class="mt-auto">
        <div class="relative mx-0.5 mb-[19px] mt-[15px] rounded-xl bg-[#223653] p-[15px] text-[11px] text-[#dce4f1]">
          <div class="mb-[7px] text-[19px] text-[#ffca68]" aria-hidden="true">✦</div>
          <b class="text-xs">Boonlai Service</b>
          <p class="mb-[11px] mt-[5px] text-[#aab8cd]">จัดการงานซ่อม ลูกค้า และอะไหล่</p>
          <span class="mr-1 inline-block size-[7px] rounded-full bg-[#42cf9b]"></span> Workshop manager
        </div>

        <div class="flex items-center gap-[10px] px-1">
          <div class="min-w-0 flex-1">
            <RouterLink to="/userstatus"
              class="text-[#b6c1d3] no-underline transition-colors hover:text-white flex text-center p-3 border rounded-md"
              title="สถานะผู้ใช้" aria-label="สถานะผู้ใช้"> ⚙ ตั้งค่า
            </RouterLink>
          </div>

        </div>
        <!--<RouterLink to="/userregister">Register</RouterLink>
          <RouterLink to="/userlogin">Login</RouterLink>-->

      </div>
    </aside>

    <div class="flex-1 "> <!-- class="min-w-0  p-6 max-[760px]:px-3 max-[760px]:py-4" -->
      <header
        class=" p-6 topbar w-full border border-[#e9edf3] bg-white grid  grid-cols-7 justify-between content-center"
        style="height: 110px;">
        <div class="Topleft col-start-1 col-span-2 self-center">
          <h6 class="text-xs font-light">
            Boonlai Service / {{ titleName }}
          </h6>
          <h1 class="text-2xl font-semibold">{{ titleName }}</h1>
        </div>
        <div class="Topright col-end-8 col-span-2 content-center justify-end flex gap-4">
          <div class="self-center ">{{ getDate() }}</div><!--
          <button title="การแจ้งเตือน"
            class="bg-[#f4f6fa] text-xl size-10 rounded-md cursor-pointer place-self-center">♧<i></i></button>-->
        </div>
      </header>
      <RouterView />
    </div>
  </div>
</template>
