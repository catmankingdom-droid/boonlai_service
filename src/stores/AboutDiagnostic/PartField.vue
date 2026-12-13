<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { supabase } from "../supabaseClient"
import SolutionsField from './SolutionsField.vue'

const wrapperRef = ref<HTMLElement | null>(null)

const handleClickOutside = (event: MouseEvent) => {
    const target = event.target as Node | null
    if (wrapperRef.value && target && !wrapperRef.value.contains(target)) {
        isOpen.value = false
    }
}

onMounted(() => {
    document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside)
})

const errorMessage = ref<string | null>(null)
const successMessage = ref<string | null>(null)
const isProcessing = ref(false)

//const temp = ref<CreatedPart | null>(null)

const searchQuery = ref('')
const itemNumber = ref<number | null>(null)
const itemPrice = ref<number | null>(null)
const solutionFormRef = ref<InstanceType<typeof SolutionsField> | null>(null)
const editIndex = ref(-1)

interface UsedPart {
    part: PartChoice
    quantity: number
    sell_price: number
    solution: SolutionChoice
}

const usedPartList = ref<UsedPart[]>([])

interface SolutionChoice {
    id: number
    name: string
    suggested: boolean
    suggested_part_id: number | null
}

interface PartChoice {
    id: number
    name: string
    buy_price: number
    stock_quantity: number
    suggested: boolean
}

const dataInSearchQuery = ref<PartChoice | null>(null)

const results = ref<PartChoice[]>([])
const suggestedResults = ref<PartChoice[]>([])

const combinedResults = computed<PartChoice[]>(() => {
    const query = searchQuery.value.trim().toLowerCase()
    const filteredSuggested = query
        ? suggestedResults.value.filter((item) => item.name.toLowerCase().includes(query))
        : suggestedResults.value
    const suggestedIds = new Set(filteredSuggested.map((item) => item.id))
    const uniqueSearchResults = results.value.filter((item) => !suggestedIds.has(item.id))
    return [...filteredSuggested, ...uniqueSearchResults]
})

const isOpen = ref(false)

let searchTimeout: ReturnType<typeof setTimeout> | null = null

export interface PartFormData {
    name: string
    buy_price: number
    stock_quantity: number
    suggested: boolean
}

export interface CreatedPart extends PartFormData {
    id: number
}

const emit = defineEmits<{
    (e: 'partselected', part: PartChoice): void
}>()

const addSuggest = async (PartIds: number[]) => {
    errorMessage.value = null

    if (!PartIds || PartIds.length === 0) {
        suggestedResults.value = []
        return
    }

    const { data, error } = await supabase
        .from('parts')
        .select('id, name, buy_price, stock_quantity')
        .in('id', [...new Set(PartIds)])

    if (error) {
        console.error('Error fetching suggested Parts:', error)
        errorMessage.value = error.message
        return
    }

    suggestedResults.value = (data ?? []).map((row) => ({
        id: row.id,
        name: row.name,

        buy_price: row.buy_price,
        stock_quantity: row.stock_quantity,
        suggested: true,


    }))
}

const handleInput = () => {
    errorMessage.value = null
    dataInSearchQuery.value = null

    if (searchTimeout) {
        clearTimeout(searchTimeout)
    }

    if (!searchQuery.value.trim()) {
        results.value = []
        isOpen.value = false
        return
    }

    searchTimeout = setTimeout(async () => {
        const { data, error } = await supabase
            .from('parts')
            .select('id, name, buy_price, stock_quantity')
            .ilike('name', `%${searchQuery.value.trim()}%`)
            .limit(5)

        if (error) {
            console.error(`Error searching Parts:`, error)
            errorMessage.value = error.message
            return
        }

        if (data) {
            const choices: PartChoice[] = (data ?? []).map((row) => ({
                id: row.id,
                name: row.name,
                buy_price: row.buy_price,
                stock_quantity: row.stock_quantity,
                suggested: false,
            }))
            results.value = choices
            isOpen.value = true
        }
    }, 300)
}

const selectChoice = (Part: PartChoice) => {
    searchQuery.value = Part.name
    dataInSearchQuery.value = Part
    emit('partselected', Part)
    itemPrice.value = itemPrice.value ?? Part.buy_price
    isOpen.value = false
}

const handleFocus = () => {
    if (combinedResults.value.length > 0) {
        isOpen.value = true
    }
}


const clearField = () => {
    dataInSearchQuery.value = null
    searchQuery.value = ""
    itemNumber.value = null
    itemPrice.value = null
    editIndex.value = -1
    results.value = []
    suggestedResults.value = []
    isOpen.value = false
    solutionFormRef.value?.clearField()
}

const submitForm = async (): Promise<CreatedPart | null> => {
    errorMessage.value = null
    successMessage.value = null

    // 1. กรณีเลือกข้อมูลเดิมจากฐานข้อมูลไว้แล้ว -> คืน plain object ที่มี { id, name }
    if (dataInSearchQuery.value) {
        const existing: CreatedPart = { ...dataInSearchQuery.value }
        return existing
    }

    // 2. กรณีไม่ได้เลือกจากลิสต์ แต่มีข้อความพิมพ์ใหม่ -> insert ลงตาราง Parts
    const trimmedName = searchQuery.value.trim()
    if (!trimmedName) {
        return null
    }

    isProcessing.value = true
    const { data, error } = await supabase
        .from('parts')
        .insert({ name: trimmedName })
        .select('id, name, buy_price, stock_quantity')
        .single()
    isProcessing.value = false

    if (error || !data) {
        console.error('Error inserting Part:', error)
        errorMessage.value = error?.message ?? 'ไม่สามารถบันทึกข้อมูลอาการเสียได้'
        return null
    }

    const created: CreatedPart = {
        id: data.id,
        name: data.name,
        buy_price: data.buy_price,
        stock_quantity: data.stock_quantity,

        suggested: false
    }

    successMessage.value = 'บันทึกข้อมูลอะไหล่เรียบร้อยแล้ว'

    return created

}

const changeTo = (data: CreatedPart) => {
    dataInSearchQuery.value = data
    searchQuery.value = data.name
}

const addUsedPart = async () => {
    errorMessage.value = null
    successMessage.value = null

    const selectedPart = dataInSearchQuery.value ?? await submitForm()
    const selectedSolution = await solutionFormRef.value?.submitForm()

    if (!selectedPart) {
        errorMessage.value = 'กรุณาเลือกอะไหล่'
        return
    }
    if (!itemNumber.value || itemNumber.value <= 0) {
        errorMessage.value = 'กรุณากรอกจำนวนอะไหล่'
        return
    }
    if (itemPrice.value == null || itemPrice.value < 0) {
        errorMessage.value = 'กรุณากรอกราคาขาย'
        return
    }
    if (!selectedSolution) {
        errorMessage.value = 'กรุณาเลือกการแก้ปัญหาที่เกี่ยวข้อง'
        return
    }

    const usedPart: UsedPart = {
        part: selectedPart,
        quantity: itemNumber.value,
        sell_price: itemPrice.value,
        solution: selectedSolution,
    }

    const duplicateIndex = usedPartList.value.findIndex(
        (item) => item.part.id === usedPart.part.id
            && item.solution.id === usedPart.solution.id
    )
    if (duplicateIndex >= 0 && editIndex.value < 0) {
        errorMessage.value = 'อะไหล่นี้ถูกเพิ่มสำหรับการแก้ปัญหานี้แล้ว'
        return
    }

    if (editIndex.value >= 0) {
        usedPartList.value[editIndex.value] = usedPart
    } else {
        usedPartList.value.push(usedPart)
    }

    const { error: linkError } = await supabase
        .from('solutions')
        .update({ suggested_part_id: usedPart.part.id })
        .eq('id', usedPart.solution.id)
    if (linkError) {
        console.error('Error linking solution to part:', linkError)
        errorMessage.value = linkError.message
        return
    }

    clearField()
    successMessage.value = 'เพิ่มอะไหล่เข้ารายการแล้ว'
}

const removeUsedPart = (index: number) => {
    usedPartList.value.splice(index, 1)
}

const editUsedPart = (index: number) => {
    const target = usedPartList.value[index]
    if (!target) return

    editIndex.value = index
    dataInSearchQuery.value = target.part
    searchQuery.value = target.part.name
    itemNumber.value = target.quantity
    itemPrice.value = target.sell_price
    solutionFormRef.value?.changeTo(target.solution)
}

const handleSolutionSelected = async (solution: SolutionChoice) => {
    const partId = solution.suggested_part_id
    if (partId == null) {
        suggestedResults.value = []
        return
    }
    await addSuggest([partId])
}

defineExpose({ clearField, submitForm, changeTo, addSuggest, usedPartList })
</script>

<template>
    <form @submit.prevent="submitForm" class="space-y-3 w-full">
        <div v-if="isProcessing" class="text-sm text-blue-600 font-medium">
            กำลังบันทึกข้อมูล...
        </div>
        <div v-if="errorMessage" class="text-sm text-red-600 font-medium">
            {{ errorMessage }}
        </div>
        <div v-if="successMessage" class="text-sm text-green-600 font-medium">
            {{ successMessage }}
        </div>

        <div ref="wrapperRef" class="autocomplete-wrapper relative flex-1 min-w-0">
            <div class="grid grid-cols-4 items-start gap-2 w-full">
                <div class="relative min-w-0">
                    <input type="text" v-model="searchQuery" @input="handleInput" @focus="handleFocus"
                        placeholder="พิมพ์ชื่ออะไหล่"
                        class="w-full px-3 py-2.5 border border-gray-300 rounded-md text-[0.95rem] outline-none focus:border-blue-500" />

                    <ul v-if="isOpen && combinedResults.length > 0"
                        class="absolute top-full left-0 right-0 bg-white border border-gray-300 border-t-0 rounded-b-md list-none p-0 m-0 z-20 max-h-[220px] overflow-y-auto shadow-lg">
                        <li v-for="part in combinedResults" :key="part.id" @click="selectChoice(part)"
                            class="px-3.5 py-2.5 cursor-pointer border-b border-gray-100 transition-colors duration-200 bg-white hover:bg-gray-50 flex items-center justify-between gap-2">
                            <div class="flex items-center gap-1.5 font-semibold text-gray-800">
                                <span>{{ part.name }}</span>
                                <svg v-if="part.suggested" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                                    fill="currentColor" class="w-4 h-4 text-amber-400 shrink-0" aria-label="แนะนำ">
                                    <path fill-rule="evenodd"
                                        d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.006 5.404.434c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.434 2.082-5.005Z"
                                        clip-rule="evenodd" />
                                </svg>
                            </div>
                        </li>
                    </ul>

                    <div v-if="isOpen && searchQuery.trim() && combinedResults.length === 0"
                        class="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-b-md p-3 text-center text-gray-400 z-20 text-sm">
                        ไม่พบอะไหล่ในระบบ
                    </div>
                </div>
                <div>
                    <div
                        class="flex items-center border border-gray-300 rounded-md bg-white focus-within:border-blue-500 overflow-hidden">
                        <input type="number" v-model="itemNumber" placeholder="จำนวน" min="1"
                            class="w-full px-3 py-2.5 text-[0.95rem] outline-none bg-transparent" />
                        <span
                            class="px-2 py-2.5 text-xs text-gray-500 bg-gray-50 border-l border-gray-200 select-none shrink-0">
                            ชิ้น
                        </span>
                    </div>
                </div>

                <div>
                    <div
                        class="flex items-center border border-gray-300 rounded-md bg-white focus-within:border-blue-500 overflow-hidden">
                        <input type="number" v-model="itemPrice" placeholder="ราคา" min="0" step="100"
                            class="w-full px-3 py-2.5 text-[0.95rem] outline-none bg-transparent" />
                        <span
                            class="px-2 py-2.5 text-xs text-gray-500 bg-gray-50 border-l border-gray-200 select-none shrink-0">
                            บาท
                        </span>
                    </div>
                </div>
                <SolutionsField ref="solutionFormRef" @soldata="handleSolutionSelected" />
            </div>
        </div>

        <div class="flex gap-2">
            <button type="button" @click="addUsedPart" class="py-2 px-4 bg-blue-600 text-white rounded-xl">
                เพิ่มเข้ารายการ
            </button>
            <button v-if="editIndex >= 0" type="button" @click="addUsedPart"
                class="py-2 px-4 bg-amber-500 text-white rounded-xl">
                แก้ไข
            </button>
            <button v-if="editIndex >= 0" type="button" @click="clearField"
                class="py-2 px-4 bg-gray-500 text-white rounded-xl">
                ยกเลิกการแก้ไข
            </button>
        </div>

        <div class="autocomplete-wrapper relative flex-1 min-w-0">
            <ul v-if="usedPartList.length > 0">
                <li v-for="(value, index) in usedPartList" :key="index"
                    class="px-3.5 py-2.5 cursor-pointer border-b border-gray-100 transition-colors duration-200 bg-white hover:bg-gray-50">
                    <span class="font-semibold text-gray-800">
                        {{ value.part.name }} | จำนวน {{ value.quantity }} ชิ้น | {{ value.sell_price }} บาท |
                        แก้ไขด้วย {{ value.solution.name }}
                    </span><button type="button" @click="editUsedPart(index)"
                        class="ml-2 px-2 py-0.5 text-xs bg-red-500 text-white rounded hover:bg-red-600">
                        แก้ไข
                    </button><button type="button" @click="removeUsedPart(index)"
                        class="ml-2 px-2 py-0.5 text-xs bg-red-500 text-white rounded hover:bg-red-600">
                        ลบ
                    </button>

                </li>
            </ul>
            <div v-else>ยังไม่มีรายการอะไหล่ที่ใช้</div>
        </div>
    </form>
</template>