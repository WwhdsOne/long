<script setup>
import './AdminPage.css'
import AdminBlacklistTab from '../components/admin/AdminBlacklistTab.vue'
import AdminBossTab from '../components/admin/AdminBossTab.vue'
import AdminContentTab from '../components/admin/AdminContentTab.vue'
import AdminDashboardTab from '../components/admin/AdminDashboardTab.vue'
import AdminEquipmentTab from '../components/admin/AdminEquipmentTab.vue'
import AdminHistoryTab from '../components/admin/AdminHistoryTab.vue'
import AdminRoomTab from '../components/admin/AdminRoomTab.vue'
import AdminShopTab from '../components/admin/AdminShopTab.vue'
import AdminTaskTab from '../components/admin/AdminTaskTab.vue'
import {useAdminPage} from './admin/useAdminPage'
import {reactive} from "vue";

const admin = reactive(useAdminPage())
</script>

<template>
  <main class="page-shell admin-shell">
    <div class="page-shell__glow page-shell__glow--pink"></div>
    <div class="page-shell__glow page-shell__glow--blue"></div>
    <div class="page-shell__glow page-shell__glow--yellow"></div>

    <section class="hero">
      <div class="hero__copy">
        <p class="hero__eyebrow">Long Control Room</p>
        <h1>管理现场、Boss 与掉落。</h1>
        <p class="hero__lede">这里管理 Boss、装备、公告和留言，也能把素材图片直传到 OSS。</p>
      </div>

      <div class="hero__status">
        <span class="live-pill">
          <span class="live-pill__dot"></span>
          {{ admin.authenticated ? '后台已解锁' : '等待登录' }}
        </span>
        <a class="hero__admin-link" href="/">返回前台</a>
      </div>
    </section>

    <section v-if="admin.checkingSession.value" class="admin-card admin-card--single">
      <p class="feedback-panel">正在确认后台会话...{{ admin.checkingSession.value }}</p>
    </section>

    <section v-else-if="!admin.authenticated" class="admin-card admin-card--single">
      <div class="social-card__head">
        <p class="vote-stage__eyebrow">后台登录</p>
        <strong>固定口令</strong>
      </div>

      <p class="social-card__copy">先输入后台账号口令，解锁 Boss、装备和内容配置。</p>
      <p v-if="admin.errorMessage" class="feedback feedback--error">{{ admin.errorMessage }}</p>

      <form class="admin-form" @submit.prevent="admin.login">
        <input v-model="admin.loginForm.username" class="nickname-form__input" type="text" placeholder="账号"/>
        <input v-model="admin.loginForm.password" class="nickname-form__input" type="password" placeholder="口令"/>
        <button class="nickname-form__submit" type="submit" :disabled="admin.saving">
          {{ admin.saving ? '正在解锁...' : '进入后台' }}
        </button>
      </form>
    </section>

    <section v-else class="admin-layout">
      <article class="admin-card admin-card--toolbar">
        <div>
          <p class="vote-stage__eyebrow">控制台</p>
          <strong>{{ admin.adminState.boss?.name || '暂无活动 Boss' }}</strong>
        </div>

        <div class="admin-toolbar__actions">
          <label class="admin-room-select">
            <span>房间</span>
            <select class="nickname-form__input" :value="admin.adminRoomId"
                    @change="admin.switchAdminRoom($event.target.value)">
              <option v-if="!admin.adminRoomSettings.length" :value="admin.adminRoomId">房间 {{ admin.adminRoomId }}</option>
              <option v-for="room in admin.adminRoomSettings" :key="room.id" :value="room.id">
                {{ room.displayName || `房间 ${room.id}` }}{{ room.cycleEnabled ? ' · 循环中' : '' }}
              </option>
            </select>
          </label>
          <button class="nickname-form__ghost" type="button" @click="admin.refreshAll">刷新数据</button>
          <button class="nickname-form__ghost" type="button" @click="admin.logout">退出后台</button>
        </div>

        <p v-if="admin.errorMessage" class="feedback feedback--error">{{ admin.errorMessage }}</p>
        <p v-else-if="admin.successMessage" class="feedback">{{ admin.successMessage }}</p>
      </article>

      <article class="admin-card">
        <div class="admin-tabs">
          <button class="admin-tab" :class="{ 'admin-tab--active': admin.activeTab === 'boss' }"
                  @click="admin.activeTab = 'boss'">Boss
          </button>
          <button class="admin-tab" :class="{ 'admin-tab--active': admin.activeTab === 'equipment' }"
                  @click="admin.activeTab = 'equipment'; admin.fetchEquipmentPage(admin.equipmentPage.page)">装备
          </button>
          <button class="admin-tab" :class="{ 'admin-tab--active': admin.activeTab === 'shop' }"
                  @click="admin.activeTab = 'shop'; admin.fetchShopItems()">商店
          </button>
          <button class="admin-tab" :class="{ 'admin-tab--active': admin.activeTab === 'rooms' }"
                  @click="admin.activeTab = 'rooms'; admin.fetchAdminRoomSettings()">房间
          </button>
          <button class="admin-tab" :class="{ 'admin-tab--active': admin.activeTab === 'content' }"
                  @click="admin.activeTab = 'content'; admin.fetchAnnouncements(); admin.fetchMessages()">内容
          </button>
          <button class="admin-tab" :class="{ 'admin-tab--active': admin.activeTab === 'history' }"
                  @click="admin.activeTab = 'history'; admin.fetchBossHistory(admin.bossHistoryPage.page)">历史
          </button>
          <button class="admin-tab" :class="{ 'admin-tab--active': admin.activeTab === 'tasks' }"
                  @click="admin.activeTab = 'tasks'; admin.fetchTasks()">任务
          </button>
          <button class="admin-tab" :class="{ 'admin-tab--active': admin.activeTab === 'blacklist' }"
                  @click="admin.activeTab = 'blacklist'; admin.fetchBlacklist()">风险名单
          </button>
          <button class="admin-tab" :class="{ 'admin-tab--active': admin.activeTab === 'dashboard' }"
                  @click="admin.activeTab = 'dashboard'">看板
          </button>
        </div>

        <div v-if="admin.loading" class="feedback-panel">
          <p>后台数据加载中...</p>
        </div>

        <AdminBossTab
            v-else-if="admin.activeTab === 'boss'"
            :admin-state="admin.adminState"
            :boss-cycle-enabled="admin.bossCycleEnabled"
            :boss-form="admin.bossForm"
            :boss-templates="admin.bossTemplates"
            :equipment-options="admin.equipmentOptions"
            :has-boss="admin.hasBoss"
            :has-equipment-templates="admin.hasEquipmentTemplates"
            :loot-rows="admin.lootRows"
            :saving="admin.saving"
            :selected-boss-template="admin.selectedBossTemplate"
            :selected-boss-template-id="admin.selectedBossTemplateId"
            :add-loot-row="admin.addLootRow"
            :deactivate-boss="admin.deactivateBoss"
            :delete-boss-template="admin.deleteBossTemplate"
            :disable-boss-cycle="admin.disableBossCycle"
            :edit-boss-template="admin.editBossTemplate"
            :enable-boss-cycle="admin.enableBossCycle"
            :save-boss-cycle-queue="admin.saveBossCycleQueue"
            :find-equipment-template="admin.findEquipmentTemplate"
            :format-item-stats="admin.formatItemStats"
            :remove-loot-row="admin.removeLootRow"
            :save-boss-template="admin.saveBossTemplate"
            :save-loot="admin.saveLoot"
            :select-boss-template="admin.selectBossTemplate"
        />

        <AdminEquipmentTab
            v-else-if="admin.activeTab === 'equipment'"
            :equipment-page="admin.equipmentPage"
            :equipment-form="admin.equipmentForm"
            :equipment-prompt="admin.equipmentPrompt"
            :show-equipment-editor="admin.showEquipmentEditor"
            :loading-equipment="admin.loadingEquipment"
            :generating-equipment-draft="admin.generatingEquipmentDraft"
            :saving="admin.saving"
            :format-item-stats="admin.formatItemStats"
            :open-new-equipment="admin.openNewEquipment"
            :update-equipment-prompt="admin.updateEquipmentPrompt"
            :generate-equipment-draft="admin.generateEquipmentDraft"
            :save-equipment="admin.saveEquipment"
            :edit-equipment="admin.editEquipment"
            :delete-equipment="admin.deleteEquipment"
            :fetch-equipment-page="admin.fetchEquipmentPage"
            :upload-equipment-image="admin.uploadEquipmentImage"
        />
        <AdminShopTab
            v-else-if="admin.activeTab === 'shop'"
            :shop-items="admin.shopItems"
            :shop-item-form="admin.shopItemForm"
            :loading-shop-items="admin.loadingShopItems"
            :saving="admin.saving"
            :open-new-shop-item="admin.openNewShopItem"
            :save-shop-item="admin.saveShopItem"
            :edit-shop-item="admin.editShopItem"
            :delete-shop-item="admin.deleteShopItem"
            :upload-shop-image="admin.uploadShopImage"
            :upload-shop-preview-image="admin.uploadShopPreviewImage"
            :upload-shop-cursor-image="admin.uploadShopCursorImage"
        />
        <AdminRoomTab
            v-else-if="admin.activeTab === 'rooms'"
            :rooms="admin.adminRoomSettings"
            :saving="admin.saving"
            :save-room-display-name="admin.saveRoomDisplayName"
            :create-room="admin.createRoom"
            :set-room-open="admin.setRoomOpen"
            :refresh-rooms="admin.fetchAdminRoomSettings"
        />
        <AdminContentTab
            v-else-if="admin.activeTab === 'content'"
            :announcement-form="admin.announcementForm"
            :announcements="admin.announcements"
            :loading-announcements="admin.loadingAnnouncements"
            :loading-messages="admin.loadingMessages"
            :message-page="admin.messagePage"
            :saving="admin.saving"
            :delete-announcement="admin.deleteAnnouncement"
            :delete-message="admin.deleteMessage"
            :fetch-messages="admin.fetchMessages"
            :format-time="admin.formatTime"
            :save-announcement="admin.saveAnnouncement"
        />

        <AdminHistoryTab
            v-else-if="admin.activeTab === 'history'"
            :boss-history-page="admin.bossHistoryPage"
            :loading-history="admin.loadingHistory"
            :format-item-stats="admin.formatItemStats"
            :fetch-boss-history="admin.fetchBossHistory"
        />

        <AdminTaskTab
            v-else-if="admin.activeTab === 'tasks'"
            :task-definitions="admin.taskDefinitions"
            :task-form="admin.taskForm"
            :task-archives="admin.taskArchives"
            :task-cycle-results="admin.taskCycleResults"
            :equipment-options="admin.equipmentOptions"
            :selected-task-id="admin.selectedTaskId"
            :selected-task-cycle-key="admin.selectedTaskCycleKey"
            :loading-tasks="admin.loadingTasks"
            :loading-task-archives="admin.loadingTaskArchives"
            :loading-task-results="admin.loadingTaskResults"
            :saving="admin.saving"
            :fetch-tasks="admin.fetchTasks"
            :fetch-task-archives="admin.fetchTaskArchives"
            :fetch-task-cycle-results="admin.fetchTaskCycleResults"
            :save-task-definition="admin.saveTaskDefinition"
            :activate-task-definition="admin.activateTaskDefinition"
            :deactivate-task-definition="admin.deactivateTaskDefinition"
            :duplicate-task-definition="admin.duplicateTaskDefinition"
            :archive-expired-tasks="admin.archiveExpiredTasks"
            :edit-task-definition="admin.editTaskDefinition"
            :open-new-task="admin.openNewTask"
            :add-task-equipment-reward="admin.addTaskEquipmentReward"
            :remove-task-equipment-reward="admin.removeTaskEquipmentReward"
            :format-time="admin.formatTime"
        />

        <AdminBlacklistTab
            v-else-if="admin.activeTab === 'blacklist'"
            :blacklist-page="admin.blacklistPage"
            :loading-blacklist="admin.loadingBlacklist"
            :saving="admin.saving"
            :fetch-blacklist="admin.fetchBlacklist"
            :unblock-blacklist-entry="admin.unblockBlacklistEntry"
            :format-duration="admin.formatDuration"
            :format-time="admin.formatTime"
        />

        <AdminDashboardTab
            v-else
            :admin-state="admin.adminState"
            :equipment-options="admin.equipmentOptions"
            :loading-players="admin.loadingPlayers"
            :player-page="admin.playerPage"
            :fetch-player-page="admin.fetchPlayerPage"
            :grant-player-equipment="admin.grantPlayerEquipment"
            :reset-player-password="admin.resetPlayerPassword"
            :saving="admin.saving"
        />
      </article>
    </section>
  </main>
</template>
