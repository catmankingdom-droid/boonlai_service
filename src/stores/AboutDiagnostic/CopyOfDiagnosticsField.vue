<script setup>
import { ref } from 'vue'
import { supabase } from '../stores/supabaseClient'

const errorMessage = ref(null)
const successMessage = ref(null)
const isProcessing = ref(false)
const editIndex = ref(-1)

/*const emit = defineEmits([suggestedPart])
defineExpose({ submitForm, resetForm })*/

const searchQuery = ref({ //ข้อความในช่องค้นหา
    symptoms: '',
    causes: '',
    solutions: '',
})

const dataInSearchQuery = ref({ //ข้อความในช่องค้นหา
    symptoms: null,
    causes: null,
    solutions: null,
})

const results = ref({ //ผลจากการค้นหาชุดคำ
    symptoms: [],
    causes: [],
    solutions: [],
})

const isOpen = ref({
    symptoms: false,
    causes: false,
    solutions: false,
})

const searchTimeouts = {
    symptoms: null,
    causes: null,
    solutions: null,
}
const combo = ref([])

const setIsOpen = (scs, tfSet) => {
    switch (scs) {
        case 'symptoms':
            isOpen.value.symptoms = tfSet
            break
        case 'causes':
            isOpen.value.causes = tfSet
            break
        case 'solutions':
            isOpen.value.solutions = tfSet
            break
    }
}

const handleInput = (scs) => {
    errorMessage.value = null
    clearTimeout(searchTimeouts[scs])

    if (!searchQuery.value[scs].trim()) {
        results.value[scs] = []
        setIsOpen(scs, false)
        return
    }

    searchTimeouts[scs] = setTimeout(async () => {
        const select = scs == "solutions" ? ", suggested_part_id" : ""
        const { data, error } = await supabase
            .from(scs)
            .select('id, name' + select)
            .ilike('name', `%${searchQuery.value[scs].trim()}%`)
            .limit(5)

        if (error) {
            console.error(`Error searching ${scs}:`, error)
            errorMessage.value = error.message
            return
        }

        if (data) {
            results.value[scs] = data
            setIsOpen(scs, true)
        }
    }, 300)
}

const handleSymInput = () => handleInput('symptoms')
const handleCauInput = () => handleInput('causes')
const handleSoluteInput = () => handleInput('solutions')

const selectSymChoice = (symptom) => {
    searchQuery.value.symptoms = symptom.name
    dataInSearchQuery.value.symptoms = symptom
    setIsOpen('symptoms', false)
}

const handleSymFocus = () => {
    if (results.value.symptoms.length > 0) {
        setIsOpen('symptoms', true)
    }
}

const selectCauseChoice = (cause) => {
    searchQuery.value.causes = cause.name
    dataInSearchQuery.value.causes = cause
    setIsOpen('causes', false)
}

const handleCauseFocus = () => {
    if (results.value.causes.length > 0) {
        setIsOpen('causes', true)
    }
}

const selectSoluteChoice = (solute) => {
    searchQuery.value.solutions = solute.name
    dataInSearchQuery.value.solutions = solute
    setIsOpen('solutions', false)
}

const handleSoluteFocus = () => {
    if (results.value.solutions.length > 0) {
        setIsOpen('solutions', true)
    }
}

const clearField = () => {
    editIndex.value = -1
    dataInSearchQuery.value = { //ข้อความในช่องค้นหา
        symptoms: null,
        causes: null,
        solutions: null,
    }
    searchQuery.value.symptoms = ""
    searchQuery.value.causes = ""
    searchQuery.value.solutions = ""
}

const removeCombo = (index) => {
    combo.value.splice(index, 1)
}

const editCombo = (index) => {
    editIndex.value = index
    const target = combo.value[index]
    if (target) {
        searchQuery.value = { ...target }
    }
}

const editCurrentCombo = () => {
    if (editIndex.value >= 0) {
        /*const dataToPush = {
            symptoms: dataInSearchQuery.value.symptoms,
            causes: dataInSearchQuery.value.causes,
            solutions: dataInSearchQuery.value.solutions,
        }*/
        combo.value[editIndex.value] = { dataToPush }
    }
    clearField()
}

const submitForm = () => {
    /*const dataToPush = {
        symptoms: dataInSearchQuery.value.symptoms,
        causes: dataInSearchQuery.value.causes,
        solutions: dataInSearchQuery.value.solutions,
    }*/
    combo.value.push({
        symptoms: dataInSearchQuery.value.symptoms,
        causes: dataInSearchQuery.value.causes,
        solutions: dataInSearchQuery.value.solutions,
    })
    //combo.value.pop()
    clearField()
}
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

        <!-- เรียงแนวนอน 3 ช่องเท่าๆ กัน ไม่ตกบรรทัด -->
        <div class="flex items-start gap-2 w-full">
            <!-- ช่องค้นหาอาการ -->
            <div class="autocomplete-wrapper relative flex-1 min-w-0">
                <input type="text" v-model="searchQuery.symptoms" @input="handleSymInput" @focus="handleSymFocus"
                    placeholder="พิมพ์อาการเสียรถยนต์"
                    class="w-full px-3 py-2.5 border border-gray-300 rounded-md text-[0.95rem] outline-none focus:border-blue-500" />

                <ul v-if="isOpen.symptoms && results.symptoms.length > 0"
                    class="absolute top-full left-0 right-0 bg-white border border-gray-300 border-t-0 rounded-b-md list-none p-0 m-0 z-20 max-h-[220px] overflow-y-auto shadow-lg">
                    <li v-for="sym in results.symptoms" :key="sym.id" @click="selectSymChoice(sym)"
                        class="px-3.5 py-2.5 cursor-pointer border-b border-gray-100 transition-colors duration-200 bg-white hover:bg-gray-50">
                        <div class="font-semibold text-gray-800">{{ sym.name }}</div>
                    </li>
                </ul>

                <div v-if="isOpen.symptoms && searchQuery.symptoms.trim() && results.symptoms.length === 0"
                    class="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-b-md p-3 text-center text-gray-400 z-20 text-sm">
                    ไม่พบอาการเสียในระบบ <button type="button" @click="isOpen.symptoms = false"
                        class="py-2 px-4 bg-blue-600 text-white rounded-xl">
                        กดเพื่อปิด
                    </button>
                </div>
            </div>

            <!-- ช่องค้นหาสาเหตุ -->
            <div class="autocomplete-wrapper relative flex-1 min-w-0">
                <input type="text" v-model="searchQuery.causes" @input="handleCauInput" @focus="handleCauseFocus"
                    placeholder="พิมพ์สาเหตุ"
                    class="w-full px-3 py-2.5 border border-gray-300 rounded-md text-[0.95rem] outline-none focus:border-blue-500" />

                <ul v-if="isOpen.causes && results.causes.length > 0"
                    class="absolute top-full left-0 right-0 bg-white border border-gray-300 border-t-0 rounded-b-md list-none p-0 m-0 z-20 max-h-[220px] overflow-y-auto shadow-lg">
                    <li v-for="cau in results.causes" :key="cau.id" @click="selectCauseChoice(cau)"
                        class="px-3.5 py-2.5 cursor-pointer border-b border-gray-100 transition-colors duration-200 bg-white hover:bg-gray-50">
                        <div class="font-semibold text-gray-800">{{ cau.name }}</div>
                    </li>
                </ul>

                <div v-if="isOpen.causes && searchQuery.causes.trim() && results.causes.length === 0"
                    class="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-b-md p-3 text-center text-gray-400 z-20 text-sm">
                    ไม่พบสาเหตุในระบบ <button type="button" @click="isOpen.causes = false"
                        class="py-2 px-4 bg-blue-600 text-white rounded-xl">
                        กดเพื่อปิด
                    </button>
                </div>
            </div>

            <!-- ช่องค้นหาวิธีการแก้ -->
            <div class="autocomplete-wrapper relative flex-1 min-w-0">
                <input type="text" v-model="searchQuery.solutions" @input="handleSoluteInput" @focus="handleSoluteFocus"
                    placeholder="พิมพ์วิธีการแก้"
                    class="w-full px-3 py-2.5 border border-gray-300 rounded-md text-[0.95rem] outline-none focus:border-blue-500" />

                <ul v-if="isOpen.solutions && results.solutions.length > 0"
                    class="absolute top-full left-0 right-0 bg-white border border-gray-300 border-t-0 rounded-b-md list-none p-0 m-0 z-20 max-h-[220px] overflow-y-auto shadow-lg">
                    <li v-for="solute in results.solutions" :key="solute.id" @click="selectSoluteChoice(solute)"
                        class="px-3.5 py-2.5 cursor-pointer border-b border-gray-100 transition-colors duration-200 bg-white hover:bg-gray-50">
                        <div class="font-semibold text-gray-800">{{ solute.name }}</div>
                    </li>
                </ul>

                <div v-if="isOpen.solutions && searchQuery.solutions.trim() && results.solutions.length === 0"
                    class="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-b-md p-3 text-center text-gray-400 z-20 text-sm">
                    ไม่พบวิธีการแก้ <button type="button" @click="isOpen.solutions = false"
                        class="py-2 px-4 bg-blue-600 text-white rounded-xl">
                        กดเพื่อปิด
                    </button>
                </div>
            </div>
        </div>
        <div class="flex gap-2"><button type="button" @click="submitForm"
                class="py-2 px-4 bg-blue-600 text-white rounded-xl">
                บันทึก
            </button>

            <button v-if="editIndex >= 0" type="button" @click="editCurrentCombo"
                class="py-2 px-4 bg-blue-600 text-white rounded-xl">
                แก้ไข
            </button>
            <button v-if="editIndex >= 0" type="button" @click="clearField"
                class="py-2 px-4 bg-blue-600 text-white rounded-xl">
                ยกเลิกการแก้ไข
            </button>
        </div>

    </form>
    <!--<div class="autocomplete-wrapper relative flex-1 min-w-0">
        <div>{{ results.symptoms }}</div>
        <div>{{ results.causes }}</div>
        <div>{{ results.solutions }}</div>
    </div>-->
    <div class="autocomplete-wrapper relative flex-1 min-w-0">
        <div>{{ dataInSearchQuery }}</div>
        <div>{{ combo }}</div>
        <ul v-if="combo.length > 0">
            <div class="font-semibold text-gray-800">มีอยู่</div>
            <li v-for="(value, index) in combo" :key="index"
                class="px-3.5 py-2.5 cursor-pointer border-b border-gray-100 transition-colors duration-200 bg-white hover:bg-gray-50">
                <span class="font-semibold text-gray-800">{{ value.symptoms }}|{{ value.causes }}|{{ value.solutions }}
                </span><button type="button" @click="editCombo(index)"
                    class="ml-2 px-2 py-0.5 text-xs bg-red-500 text-white rounded hover:bg-red-600">
                    แก้ไข
                </button><button type="button" @click="removeCombo(index)"
                    class="ml-2 px-2 py-0.5 text-xs bg-red-500 text-white rounded hover:bg-red-600">
                    ลบ
                </button>

            </li>
        </ul>
        <div v-else>ยังไม่มีcombo</div>
    </div>
</template>