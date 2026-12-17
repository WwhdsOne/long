<script setup>
import {reactive, ref, watch} from 'vue'

const props = defineProps({
  rooms: {
    type: Array,
    default: () => [],
  },
  saving: {
    type: Boolean,
    default: false,
  },
  saveRoomDisplayName: {
    type: Function,
    required: true,
  },
  createRoom: {type: Function, required: true},
  setRoomOpen: {type: Function, required: true},
  refreshRooms: {type: Function, required: true},
})

const draftNames = reactive({})
const newRoomName = ref('')
const stateLabels = {open: '开放', closed: '关闭', starting: '启动中', waiting: '等待容量', draining: '清退中', failed: '运行异常'}
const phaseLabels = {idle: '待机', fighting: '战斗中', settling: '结算中', intermission: '场间选择', awaiting_settlement: '等待结算', review: '旧场次待核查'}
const settlementLabels = {pending: '正在结算', granted: '结算完成', retrying: '自动重试中', review: '待人工核查'}
const failureLabels = {
  legacy_lock: '旧版记录无法确认到账情况，已暂停发奖',
  legacy_instance: '旧版场次状态异常，请核对击杀和奖励记录',
  plan: '奖励方案生成失败',
  grant: '部分奖励未到账',
  history: '战斗记录保存失败',
  finalize: '结算确认失败',
}

async function createClosedRoom() {
  if (await props.createRoom(newRoomName.value)) newRoomName.value = ''
}

watch(
    () => props.rooms,
    (nextRooms, previousRooms = [], onCleanup) => {
      const previousNames = new Map(previousRooms.map(room => [room.id, room.displayName || '']))
      for (const room of nextRooms) {
        if (!previousNames.has(room.id) || draftNames[room.id] === previousNames.get(room.id)) {
          draftNames[room.id] = room.displayName || ''
        }
      }
      if (nextRooms.some(room => ['starting', 'waiting', 'draining'].includes(room.state) ||
          ['pending', 'retrying'].includes(room.settlement?.state))) {
        const timer = setTimeout(props.refreshRooms, 3000)
        onCleanup(() => clearTimeout(timer))
      }
    },
    {immediate: true},
)
</script>

<template>
  <section class="admin-stack">
    <div class="social-card__head">
      <p class="vote-stage__eyebrow">房间管理</p>
      <button type="button" class="nickname-form__ghost" :disabled="saving" @click="refreshRooms">刷新状态</button>
    </div>
    <p class="social-card__copy">新房间默认关闭，未命名时默认显示「房间 N」。开房将启动战斗服务，就绪后玩家才可进入。</p>
    <form class="admin-room-card__body" @submit.prevent="createClosedRoom">
      <input v-model="newRoomName" class="nickname-form__input" type="text" maxlength="64" :disabled="saving"
             placeholder="新房间名称（可选）" aria-label="新房间名称">
      <button class="nickname-form__submit" type="submit" :disabled="saving">创建房间</button>
    </form>

    <div class="admin-room-list">
      <article v-for="room in rooms" :key="room.id" class="admin-room-card">
        <div class="admin-room-card__head">
          <strong>房间 ID {{ room.id }} · {{ room.displayName || `房间 ${room.id}` }}</strong>
          <span class="admin-room-card__state" :data-state="room.state">{{ stateLabels[room.state] || '未就绪' }}</span>
        </div>
        <div class="admin-room-card__meta">
          <span>{{ phaseLabels[room.phase] || '待机' }} · {{ room.memberCount || 0 }} 人</span>
          <span>当前 Boss：{{ room.currentBossName || '暂无 Boss' }}</span>
          <span>循环状态：{{ room.cycleEnabled ? '开启' : '关闭' }}</span>
        </div>
        <div v-if="room.settlement" class="admin-room-card__meta">
          <span>最近奖励 · {{ settlementLabels[room.settlement.state] || '正在确认' }}</span>
          <span v-if="room.settlement.state === 'review'">Boss 编号 {{ room.settlement.bossId }}</span>
          <span v-if="room.settlement.countsKnown">到账 {{ room.settlement.granted }} / {{ room.settlement.qualified }} 人</span>
          <span v-if="room.settlement.failure" class="feedback feedback--error">
            {{ failureLabels[room.settlement.failure] || '请核查结算记录' }}
          </span>
        </div>
        <p v-if="room.lastError" class="feedback feedback--error">{{ room.lastError }}</p>
        <form class="admin-room-card__body" @submit.prevent="saveRoomDisplayName(room.id, draftNames[room.id])">
          <input
              v-model="draftNames[room.id]"
              class="nickname-form__input"
              :aria-label="`房间 ${room.id} 的显示名`"
              maxlength="64"
              type="text"
              placeholder="输入房间显示名"
          />
          <button class="nickname-form__ghost" type="submit" :disabled="saving">
            保存房间名
          </button>
        </form>
        <div v-if="room.phase !== 'review'" class="admin-room-card__actions">
          <button v-if="room.state === 'closed' || (room.state === 'failed' && room.open)" class="nickname-form__submit"
                  type="button" :disabled="saving || !room.generation" @click="setRoomOpen(room, true)">
            {{ room.state === 'failed' ? '重试启动' : '开房' }}
          </button>
          <button v-if="room.open || room.state === 'failed'" class="nickname-form__ghost"
                  type="button" :disabled="saving || !room.generation" @click="setRoomOpen(room, false)">
            {{ room.state === 'waiting' ? '取消排队' : room.open ? '关房并清退' : '重试关闭' }}
          </button>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.admin-stack {
  display: grid;
  gap: 16px;
}

.admin-room-list {
  display: grid;
  gap: 12px;
}

.admin-room-card {
  display: grid;
  gap: 10px;
  padding: 14px;
  border: 1px solid rgba(132, 166, 214, 0.2);
  border-radius: 14px;
  background: rgba(10, 18, 31, 0.62);
}

.admin-room-card__head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  overflow-wrap: anywhere;
}

.admin-room-card__state {
  flex: none;
  font-size: .92rem;
  color: #a4b9d5;
}

.admin-room-card__state[data-state="open"] {
  color: #7de4ac;
}

.admin-room-card__state[data-state="failed"] {
  color: #ffafa2;
}

.admin-room-card__actions {
  display: flex;
  gap: 10px;
  justify-content: end;
  flex-wrap: wrap;
}

.admin-room-card__body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 10px;
}

.admin-room-card__body input {
  min-width: 0;
}

.admin-room-card__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  color: #8ca1c0;
  font-size: 0.92rem;
}
</style>
