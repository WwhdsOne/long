<script setup>
import {computed} from 'vue'
import {usePublicPageState} from '../pages/publicPageState'

const {battle, battleSync, battleRollback, cycleEnabled, currentPublicPage, navigatePublicPage, canAttack} = usePublicPageState()
const {session, seconds, canExit, canContinue, pending, choiceError, syncError, loginRequired, choose} = battle
const phase = computed(() => session.value?.phase)
const choosing = computed(() => phase.value === 'intermission' || phase.value === 'awaiting_settlement')
const confirmed = computed(() => session.value?.choice === 'continue')
const title = computed(() => {
  if (loginRequired.value) return '需要重新登录'
  if (phase.value === 'awaiting_settlement') return '等待奖励结算'
  if (phase.value === 'intermission') return seconds.value ? 'Boss 已击败' : '正在确认下一场'
  if (phase.value === 'settling') return '正在确认击杀'
  if (phase.value === 'fighting') return canAttack.value ? '战斗中' : '正在同步战斗'
  return '正在确认房间状态'
})

function reloadForLogin() {
  window.location.reload()
}
</script>

<template>
  <aside class="session-bar" :class="{'session-bar--choice': choosing}" aria-label="战斗会话">
    <div class="session-bar__info">
      <strong>
        <span v-if="session">房间 {{ session.roomId }} · </span>{{ title }}
        <span v-if="battleSync === 'pending'" class="session-bar__pending"> · 已受理，未同步</span>
        <span v-else-if="battleSync === 'synced'"> · 已同步</span>
        <span v-if="phase === 'intermission' && seconds > 0" role="timer" class="session-bar__seconds">{{ seconds }} 秒</span>
      </strong>
      <p v-if="loginRequired">断线不会结束战斗，场间倒计时仍按服务器时间进行。</p>
      <p v-else-if="!choosing">装备、天赋和任务领奖已锁定，击败 Boss 后可选择退出。</p>
      <p v-else-if="pending" role="status">{{ pending === 'exit' ? '正在确认退出…' : '正在确认继续…' }}</p>
      <p v-else-if="!cycleEnabled">本场未开启循环，选择退出或等待自动返回大厅。</p>
      <p v-else-if="confirmed" role="status">已选择继续，保留当前配置。等待下一场时仍可退出。</p>
      <p v-else-if="canContinue">继续将保留当前配置。未选择将自动返回大厅。</p>
      <p v-else>选择已截止，正在等待服务器确认。</p>
      <p v-if="canExit && !pending && session.exitCooldownSeconds > 0">
        主动退出后 {{ session.exitCooldownSeconds }} 秒内不能入房。<span v-if="!confirmed">到期自动退出可立即入房。</span>
      </p>
      <p v-if="session?.settlementPending && phase === 'intermission'">奖励结算中，不影响本轮选择。</p>
      <p v-if="battleSync === 'recovering' && !loginRequired" class="session-bar__pending" role="status">
        正在恢复连接。未同步的攻击可能丢失，不会自动重发。
        <button type="button" @click="reloadForLogin">刷新页面</button>
      </p>
      <p v-if="battleSync === 'replaced'" class="session-bar__pending" role="status">
        其他页面已接管战斗。如需在此继续，请刷新页面。
        <button type="button" @click="reloadForLogin">刷新页面</button>
      </p>
      <p v-if="battleRollback" class="session-bar__error" role="alert">
        房间已从上次同步的战况恢复，未同步的攻击可能已回退。
        <button type="button" @click="battleRollback = false">知道了</button>
      </p>
      <p v-if="choiceError || syncError" class="session-bar__error" role="alert">{{ choiceError || syncError }}</p>
    </div>
    <button v-if="loginRequired" type="button" @click="reloadForLogin">刷新页面</button>
    <div v-else-if="choosing" class="session-bar__actions">
      <button type="button" :disabled="!canExit || !!pending" @click="choose('exit')">退出到大厅</button>
      <button v-if="cycleEnabled" type="button" :disabled="!canContinue || !!pending"
              class="session-bar__primary" @click="choose('continue')">
        {{ confirmed ? '已选择继续' : '继续战斗' }}
      </button>
    </div>
    <button v-else-if="currentPublicPage !== 'battle'" type="button" @click="navigatePublicPage('battle')">返回战斗</button>
  </aside>
</template>

<style scoped>
.session-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  position: relative;
  z-index: 10;
  margin: -10px auto 12px;
  padding: 12px 18px;
  width: min(1380px, calc(100% - 36px));
  border-radius: 16px;
  border: 1px solid rgb(120 216 255 / 30%);
  background: #101e31;
  color: #eef4ff;
}

.session-bar--choice {
  position: fixed;
  z-index: 110;
  inset: auto 0 max(14px, env(safe-area-inset-bottom));
  margin: 0 auto;
  width: min(760px, calc(100% - 28px));
  max-height: 90dvh;
  overflow: auto;
  border-color: #ecc374;
  box-shadow: 0 14px 42px #030a17a8;
}

.session-bar__seconds {
  margin-inline-start: 10px;
  color: #ffda8e;
  font-variant-numeric: tabular-nums;
}

.session-bar__info .session-bar__pending {
  color: #ffda8e;
}

.session-bar__info p {
  margin: 4px 0 0;
  color: #bad0ef;
  font-size: .86rem;
  line-height: 1.45;
}

p.session-bar__error {
  color: #ffb4a4;
}

.session-bar__actions {
  display: flex;
  gap: 8px;
}

.session-bar button {
  padding: 10px 14px;
  white-space: nowrap;
  border-radius: 12px;
  border: 1px solid #799bc3;
  color: #eef4ff;
  font-weight: 700;
  background: #1d3450;
}

.session-bar button.session-bar__primary {
  background: linear-gradient(180deg, #fff5cf, #78d8ff);
  color: #08101a;
  border-color: transparent;
}

.session-bar button:disabled {
  opacity: .6;
}

@media (max-width: 600px) {
  .session-bar {
    font-size: .9rem;
    padding: 12px;
    width: calc(100% - 28px);
  }

  .session-bar--choice {
    display: grid;
  }

  .session-bar__actions button {
    flex: 1;
  }
}
</style>
