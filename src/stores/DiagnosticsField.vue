<script setup>
import { ref } from 'vue'
import { supabase } from '../stores/supabaseClient'
import SymtomsField from './AboutDiagnostic/SymtomsField.vue'
import CausesField from './AboutDiagnostic/CausesField.vue'
import SolutionsField from './AboutDiagnostic/SolutionsField.vue'
import ComboField from './AboutDiagnostic/ComboField.vue'

const errorMessage = ref(null)
const successMessage = ref(null)
const isProcessing = ref(false)
const editIndex = ref(-1)

const nowDataId = ref({
    symptom_id: null,
    cause_id: null,
    solution_id: null,
})
const comboSuggest = ref([])
const getSymId = async (data) => {
    nowDataId.value.symptom_id = data.id
    await fetchComboSuggestions()
}
const getCauId = async (data) => {
    nowDataId.value.cause_id = data.id
    await fetchComboSuggestions()
}
const getSoluteId = async (data) => {
    nowDataId.value.solution_id = data.id
    await fetchComboSuggestions()
}
const clearSymId = async () => {
    nowDataId.value.symptom_id = null
    await fetchComboSuggestions()
}
const clearCauId = async () => {
    nowDataId.value.cause_id = null
    await fetchComboSuggestions()
}
const clearSoluteId = async () => {
    nowDataId.value.solution_id = null
    await fetchComboSuggestions()
}

const fetchComboSuggestions = async () => {
    if (!comboFieldRef.value) return

    const hasFilter = nowDataId.value.symptom_id != null
        || nowDataId.value.cause_id != null
        || nowDataId.value.solution_id != null

    if (!hasFilter) {
        comboSuggest.value = []
        await symtomFormRef.value?.addSuggest([])
        await causeFormRef.value?.addSuggest([])
        await solutionFormRef.value?.addSuggest([])
        return
    }

    const matches = await comboFieldRef.value.fetchMatchingCombos({
        symptom_id: nowDataId.value.symptom_id,
        cause_id: nowDataId.value.cause_id,
        solution_id: nowDataId.value.solution_id,
    })
    comboSuggest.value = matches ?? []

    const symptomIds = [...new Set(matches?.map((item) => item.symptom_id).filter(Boolean) ?? [])]
    const causeIds = [...new Set(matches?.map((item) => item.cause_id).filter(Boolean) ?? [])]
    const solutionIds = [...new Set(matches?.map((item) => item.solution_id).filter(Boolean) ?? [])]
    await symtomFormRef.value?.addSuggest(symptomIds)
    await causeFormRef.value?.addSuggest(causeIds)
    await solutionFormRef.value?.addSuggest(solutionIds)
}

/*const emit = defineEmits([suggestedPart])
defineExpose({ submitForm, resetForm })*/
const symtomFormRef = ref(null)
const causeFormRef = ref(null)
const solutionFormRef = ref(null)
const comboFieldRef = ref(null)

const combo = ref([])

const clearField = () => {
    editIndex.value = -1
    nowDataId.value = {
        symptom_id: null,
        cause_id: null,
        solution_id: null,
    }
    comboSuggest.value = []

    symtomFormRef.value?.clearField()
    causeFormRef.value?.clearField()
    solutionFormRef.value?.clearField()
}

const removeCombo = (index) => {
    combo.value.splice(index, 1)
}

const editCombo = (index) => {
    editIndex.value = index
    const target = combo.value[index]
    //temp.value = "if target"
    if (target) {

        symtomFormRef.value.changeTo(target.symptoms)
        causeFormRef.value.changeTo(target.causes)
        solutionFormRef.value.changeTo(target.solutions)
    }
}

const editCurrentCombo = async () => {
    if (editIndex.value >= 0) {

        if (!symtomFormRef.value) return
        const symForm = await symtomFormRef.value.submitForm()
        if (!causeFormRef.value) return
        const cauForm = await causeFormRef.value.submitForm()
        if (!solutionFormRef.value) return
        const soluteForm = await solutionFormRef.value.submitForm()

        combo.value[editIndex.value] = {
            symptoms: symForm,
            causes: cauForm,
            solutions: soluteForm,
        }
    }
    clearField()

}

const submitForm = async () => {
    /*const dataToPush = {
        symptoms: dataInSearchQuery.value.symptoms,
        causes: dataInSearchQuery.value.causes,
        solutions: dataInSearchQuery.value.solutions,
    }*/
    if (!symtomFormRef.value) return
    const symForm = await symtomFormRef.value.submitForm()
    if (!causeFormRef.value) return
    const cauForm = await causeFormRef.value.submitForm()
    if (!solutionFormRef.value) return
    const soluteForm = await solutionFormRef.value.submitForm()
    if (!symForm || !cauForm || !soluteForm) {
        errorMessage.value = 'กรุณาเลือกอาการ สาเหตุ และวิธีแก้ไขให้ครบ'
        return
    }

    combo.value.push({
        symptoms: symForm,
        causes: cauForm,
        solutions: soluteForm,
    })




    //combo.value.pop()


    clearField()
}

const saveToDatabase = async (get_repair_id) => {
    errorMessage.value = null
    successMessage.value = null

    if (!get_repair_id) {
        errorMessage.value = 'ไม่พบรหัสใบซ่อม (repair_id)'
        return false
    }

    if (combo.value.length === 0) return true

    isProcessing.value = true
    try {
        for (const item of combo.value) {
            const payload = {
                repair_id: get_repair_id,
                symptom_id: item.symptoms?.id ?? null,
                cause_id: item.causes?.id ?? null,
                solution_id: item.solutions?.id ?? null,
            }

            const { error } = await supabase
                .from('repair_diagnostics')
                .insert(payload)

            if (error) {
                console.error('Error inserting diagnostic data:', error)
                errorMessage.value = error.message ?? 'ไม่สามารถบันทึกข้อมูลการวินิจฉัยได้'
                return false
            }
        }

        const comboSaved = await comboFieldRef.value?.recordCombos(combo.value)
        if (comboSaved === false) return false

        successMessage.value = 'บันทึกข้อมูลการวินิจฉัยเรียบร้อยแล้ว'
        //combo.value = []
        //clearField()
        return true
    } finally {
        isProcessing.value = false
    }
}

defineExpose({ saveToDatabase })
</script>

<template>
    <ComboField ref="comboFieldRef" />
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
            <SymtomsField ref="symtomFormRef" @symdata="getSymId" @symclear="clearSymId" />

            <!-- ช่องค้นหาสาเหตุ -->
            <CausesField ref="causeFormRef" @caudata="getCauId" @cauclear="clearCauId" />

            <!-- ช่องค้นหาวิธีการแก้ -->
            <SolutionsField ref="solutionFormRef" @soldata="getSoluteId" @solclear="clearSoluteId" />
        </div>


        <div class="flex gap-2"><button type="button" @click="submitForm"
                class="py-2 px-4 bg-blue-600 text-white rounded-xl">
                เพิ่มเข้ารายการ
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
        <ul v-if="combo.length > 0">
            <li v-for="(value, index) in combo" :key="index"
                class="px-3.5 py-2.5 cursor-pointer border-b border-gray-100 transition-colors duration-200 bg-white hover:bg-gray-50">
                <span class="font-semibold text-gray-800">{{ value.symptoms.name }}|{{ value.causes.name }}|{{
                    value.solutions.name }}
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