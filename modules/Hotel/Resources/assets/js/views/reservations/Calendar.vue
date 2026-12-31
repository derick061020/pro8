<template>
    <div class="rcal">
        <!-- Header -->
        <div class="page-header pe-0">
            <h2>
                <a href="/hotels">
                    <svg xmlns="http://www.w3.org/2000/svg" style="margin-top:-5px" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M3 21l18 0"/><path d="M5 21v-14l8 -4v18"/><path d="M19 21v-10l-6 -4"/><path d="M9 9l0 .01"/><path d="M9 12l0 .01"/><path d="M9 15l0 .01"/><path d="M9 18l0 .01"/></svg>
                </a>
                Calendario de Reservas
            </h2>
            <ol class="breadcrumbs">
                <li><span><a href="/hotels">Hoteles</a></span></li>
                <li class="active"><span>Calendario</span></li>
            </ol>
        </div>

        <!-- Toolbar -->
        <div class="rcal-toolbar">
            <div class="rcal-tb-left">
                <!-- View toggles -->
                <div class="rcal-view-btns">
                    <button class="rcal-vbtn" :class="{ active: viewMode === 'list' }" @click="viewMode = 'list'" title="Vista lista">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
                    </button>
                    <button class="rcal-vbtn" :class="{ active: viewMode === 'calendar' }" @click="viewMode = 'calendar'" title="Vista calendario">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                    </button>
                    <button class="rcal-vbtn" title="Buscar" @click="toggleSearch">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                    </button>
                    <button class="rcal-vbtn" title="Reporte de reservas (PDF / Excel)" @click="openExport">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                    </button>
                    <button class="rcal-vbtn rcal-vbtn-add" title="Nueva reserva" @click="newReservation">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                    </button>
                </div>

                <!-- Navigation -->
                <div class="rcal-nav">
                    <button class="rcal-nav-btn" @click="navigatePrev" title="Anterior">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
                    </button>
                    <button class="rcal-nav-btn rcal-nav-today" @click="goToday">HOY</button>
                    <button class="rcal-nav-btn" @click="navigateNext" title="Siguiente">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                    </button>
                </div>

                <!-- Period selector: día / semana / quincena / mes -->
                <div class="rcal-period-btns">
                    <button class="rcal-pbtn" :class="{ active: periodMode === 'day' }" @click="applyPeriod('day')">Día</button>
                    <button class="rcal-pbtn" :class="{ active: periodMode === 'week' }" @click="applyPeriod('week')">Semana</button>
                    <button class="rcal-pbtn" :class="{ active: periodMode === 'fortnight' }" @click="applyPeriod('fortnight')">Quincena</button>
                    <button class="rcal-pbtn" :class="{ active: periodMode === 'month' }" @click="applyPeriod('month')">Mes</button>
                </div>

                <!-- Filtro por fechas (Junior 28/12): muestra exactamente el rango elegido -->
                <el-date-picker
                    v-model="dateRange"
                    type="daterange"
                    size="small"
                    value-format="yyyy-MM-dd"
                    format="dd/MM/yyyy"
                    range-separator="a"
                    start-placeholder="Desde"
                    end-placeholder="Hasta"
                    :clearable="true"
                    class="rcal-range-picker"
                    style="width: 240px; margin-left: 8px"
                    @change="applyDateRange"
                ></el-date-picker>
            </div>

            <div class="rcal-tb-center">
                <span class="rcal-month-title">{{ monthTitle }}</span>
            </div>

            <div class="rcal-tb-right">
                <!-- Search box -->
                <div v-if="searchOpen" class="rcal-search-box">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                    <input v-model="searchQuery" placeholder="Buscar reservas, huéspedes y más" class="rcal-search-input" ref="searchInput" @keyup.esc="searchOpen = false"/>
                </div>
                <!-- Category filter -->
                <select v-model="selectedCategory" @change="applyFilters" class="rcal-select">
                    <option :value="null">Todos los tipos de habitación</option>
                    <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.description }}</option>
                </select>
                <span class="rcal-tb-label">Calendario</span>
            </div>
        </div>

        <!-- Calendar Grid -->
        <div class="rcal-container" v-loading="loading">
            <div class="rcal-scroll" ref="calScroll">
                <div class="rcal-grid" :style="{ minWidth: gridMinWidth + 'px' }">

                  <!-- ============ VISTA POR DÍAS (día/semana/quincena/mes) ============ -->
                  <template v-if="!isHourly">
                    <!-- === GLOBAL HEADER: Occupancy % row === -->
                    <div class="rcal-row rcal-row-header">
                        <div class="rcal-room-cell rcal-corner"></div>
                        <div class="rcal-days-row">
                            <div class="rcal-day-header" v-for="day in days" :key="'gh'+day.dateStr"
                                 :class="{ 'dh-today': day.isToday, 'dh-weekend': day.isWeekend }"
                                 :style="{ width: dayCellWidth + 'px' }">
                                <div class="rcal-dh-avail">
                                    <span class="rcal-dh-avail-num">{{ getDayAvailability(day).available }}</span>
                                </div>
                                <div class="rcal-dh-date">
                                    <span class="rcal-dh-dayname">{{ day.shortName }} {{ day.dayNumber }}</span>
                                </div>
                                <div class="rcal-dh-pct" :class="getPctClass(getDayAvailability(day).pct)">
                                    {{ getDayAvailability(day).pct.toFixed(periodMode === 'month' ? 0 : 2) }}%
                                </div>
                                <div v-if="periodMode !== 'month'" class="rcal-dh-sales" :class="{ 'dh-sales-today': day.isToday }">
                                    <small>Ventas: S/ {{ formatPrice(getDaySalesTotal(day)) }}</small>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- === CATEGORY GROUPS === -->
                    <template v-for="group in roomGroups">
                        <!-- Category header row -->
                        <div class="rcal-row rcal-row-category" :key="'cat'+group.id" @click="toggleCategory(group.id)">
                            <div class="rcal-room-cell rcal-cat-label">
                                <svg :class="{ 'rcal-chevron-open': !collapsedCategories[group.id] }" class="rcal-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                                <span>{{ group.name }}</span>
                            </div>
                            <div class="rcal-days-row">
                                <div class="rcal-day-cat-cell" v-for="day in days" :key="'cc'+group.id+day.dateStr"
                                     :class="{ 'dcc-today': day.isToday }"
                                     :style="{ width: dayCellWidth + 'px' }">
                                    <div class="rcal-cat-stats">
                                        <span class="rcal-cat-avail">{{ getCategoryDayStats(group, day).available }}</span>
                                        <span class="rcal-cat-price" :class="{ 'price-highlight': day.isToday }">
                                            S/ {{ formatPrice(getCategoryDayStats(group, day).price) }}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Room rows -->
                        <template v-if="!collapsedCategories[group.id]">
                            <div class="rcal-row rcal-row-room" v-for="room in group.rooms" :key="'rm'+room.id">
                                <!-- Room label -->
                                <div class="rcal-room-cell rcal-room-label">
                                    <span class="rcal-room-name">{{ room.name }}</span>
                                    <span class="rcal-room-icons">
                                        <span v-if="getRoomStatusIcon(room.status)" class="rcal-room-icon" :class="'ricon-'+room.status.toLowerCase()" :title="getRoomStatusLabel(room.status)">{{ getRoomStatusIcon(room.status) }}</span>
                                    </span>
                                </div>

                                <!-- Day cells + bars -->
                                <div class="rcal-days-row rcal-days-body" :data-room="room.id"
                                     :class="{ 'rcal-drop-target': dragOverRoomId === room.id }"
                                     @dragover.prevent="onRowDragOver(room)"
                                     @dragleave="onRowDragLeave(room)"
                                     @drop.prevent="onRowDrop(room)">
                                    <!-- Background day cells -->
                                    <div class="rcal-day-cell" v-for="(day, dayIdx) in days" :key="'dc'+room.id+day.dateStr"
                                         :class="{ 'dc-today': day.isToday, 'dc-weekend': day.isWeekend, 'dc-selecting': isCellSelected(room.id, dayIdx) }"
                                         :style="{ width: dayCellWidth + 'px' }"
                                         @mousedown.left.prevent="onCellMouseDown(room, dayIdx)"
                                         @mouseenter="onCellMouseEnter(room.id, dayIdx)">
                                    </div>

                                    <!-- Reservation bars -->
                                    <div v-for="bar in getRoomBars(room.id)" :key="'bar'+bar.id+'-'+bar.start_date"
                                         class="rcal-bar"
                                         :class="[getBarClass(bar), { 'rcal-bar-stacked': bar.isStacked, 'rcal-bar-match': isSearchMatch(bar) }]"
                                         :style="bar.style"
                                         :draggable="canMoveRoom(bar) ? 'true' : 'false'"
                                         @dragstart="onBarDragStart(bar, $event)"
                                         @dragend="onBarDragEnd"
                                         @click.stop="openDetails(bar)"
                                         :title="getBarTitle(bar) + (canMoveRoom(bar) ? '\nArrastre a otra habitación para cambiarla' : '')">
                                        <span class="rcal-bar-text">
                                            <span class="rcal-bar-ico">{{ getBarIcon(bar) }}</span>
                                            <template v-if="bar.isMultiGuest">+ </template>{{ bar.customer_name }}
                                        </span>
                                    </div>

                                    <!-- Maintenance bars -->
                                    <div v-for="mb in getRoomMaintenanceBars(room.id)" :key="'mnt'+mb.id"
                                         class="rcal-bar rcal-bar-maintenance"
                                         :style="mb.style"
                                         @click.stop="confirmDeleteMaintenance(mb)"
                                         :title="'Mantenimiento' + (mb.reason ? ' — ' + mb.reason : '') + ' (clic para eliminar)'">
                                        <span class="rcal-bar-text">🔧 Mantenimiento<template v-if="mb.reason"> · {{ mb.reason }}</template></span>
                                    </div>
                                </div>
                            </div>
                        </template>
                    </template>
                  </template>

                  <!-- ============ VISTA POR HORAS (modo Día) ============ -->
                  <template v-else>
                    <!-- Header: etiquetas de hora -->
                    <div class="rcal-row rcal-row-header">
                        <div class="rcal-room-cell rcal-corner">
                            <span class="rcal-hour-corner">{{ selectedDay ? selectedDay.shortName + ' ' + selectedDay.dayNumber : '' }}</span>
                        </div>
                        <div class="rcal-days-row">
                            <div class="rcal-hour-header" v-for="h in hours" :key="'hh'+h.h"
                                 :class="{ 'hh-now': h.isCurrent }"
                                 :style="{ width: hourCellWidth + 'px' }">
                                {{ h.label }}
                            </div>
                        </div>
                    </div>

                    <!-- Category groups (horas) -->
                    <template v-for="group in roomGroups">
                        <div class="rcal-row rcal-row-category" :key="'hcat'+group.id" @click="toggleCategory(group.id)">
                            <div class="rcal-room-cell rcal-cat-label">
                                <svg :class="{ 'rcal-chevron-open': !collapsedCategories[group.id] }" class="rcal-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                                <span>{{ group.name }}</span>
                            </div>
                            <div class="rcal-days-row">
                                <div class="rcal-hour-cat-cell" v-for="h in hours" :key="'hcc'+group.id+h.h"
                                     :class="{ 'hh-now': h.isCurrent }"
                                     :style="{ width: hourCellWidth + 'px' }"></div>
                            </div>
                        </div>

                        <template v-if="!collapsedCategories[group.id]">
                            <div class="rcal-row rcal-row-room" v-for="room in group.rooms" :key="'hrm'+room.id">
                                <div class="rcal-room-cell rcal-room-label">
                                    <span class="rcal-room-name">{{ room.name }}</span>
                                    <span class="rcal-room-icons">
                                        <span v-if="getRoomStatusIcon(room.status)" class="rcal-room-icon" :class="'ricon-'+room.status.toLowerCase()" :title="getRoomStatusLabel(room.status)">{{ getRoomStatusIcon(room.status) }}</span>
                                    </span>
                                </div>

                                <div class="rcal-days-row rcal-days-body" :data-room="room.id"
                                     :class="{ 'rcal-drop-target': dragOverRoomId === room.id }"
                                     @dragover.prevent="onRowDragOver(room)"
                                     @dragleave="onRowDragLeave(room)"
                                     @drop.prevent="onRowDrop(room)">
                                    <!-- Celdas de hora -->
                                    <div class="rcal-hour-cell" v-for="h in hours" :key="'hc'+room.id+h.h"
                                         :class="{ 'hh-now': h.isCurrent }"
                                         :style="{ width: hourCellWidth + 'px' }"
                                         @click="onHourCellClick(room, h)"></div>

                                    <!-- Barras posicionadas por hora -->
                                    <div v-for="bar in getRoomHourBars(room.id)" :key="'hbar'+bar.id"
                                         class="rcal-bar"
                                         :class="getBarClass(bar)"
                                         :style="bar.style"
                                         :draggable="canMoveRoom(bar) ? 'true' : 'false'"
                                         @dragstart="onBarDragStart(bar, $event)"
                                         @dragend="onBarDragEnd"
                                         @click.stop="openDetails(bar)"
                                         :title="getBarTitle(bar) + (canMoveRoom(bar) ? '\nArrastre a otra habitación para cambiarla' : '')">
                                        <span class="rcal-bar-text">
                                            <span class="rcal-bar-ico">{{ getBarIcon(bar) }}</span>{{ bar.customer_name }} · {{ bar.timeLabel }}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </template>
                    </template>
                  </template>

                    <!-- Empty -->
                    <div v-if="!roomGroups.length && !loading" class="rcal-empty">
                        <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21l18 0"/><path d="M5 21v-14l8 -4v18"/><path d="M19 21v-10l-6 -4"/></svg>
                        <span>No hay habitaciones para mostrar</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- Legend -->
        <div class="rcal-legend">
            <span class="rcal-lg-title">Pago:</span>
            <span class="rcal-lg-item"><i class="rcal-lg-dot lg-paid"></i>Pagado</span>
            <span class="rcal-lg-item"><i class="rcal-lg-dot lg-partial"></i>Adelanto / parcial</span>
            <span class="rcal-lg-item"><i class="rcal-lg-dot lg-unpaid"></i>Sin pagar</span>
            <span class="rcal-lg-sep"></span>
            <span class="rcal-lg-title">Tipo:</span>
            <span class="rcal-lg-item"><i class="rcal-lg-dot lg-booking"></i>📅 Reserva (rayada)</span>
            <span class="rcal-lg-item"><i class="rcal-lg-dot lg-stay"></i>🛏️ En curso (sólida)</span>
            <span class="rcal-lg-sep"></span>
            <span class="rcal-lg-item"><i class="rcal-lg-dot lg-finalized"></i>Finalizada</span>
            <span class="rcal-lg-item"><i class="rcal-lg-dot lg-cancelled"></i>Cancelada</span>
            <span class="rcal-lg-item"><i class="rcal-lg-dot lg-maint"></i>🔧 Mantenimiento</span>
        </div>

        <!-- Detail / Edit Modal -->
        <el-dialog :visible.sync="showDetail" width="640px" custom-class="rcal-modal" :show-close="true" append-to-body @close="cancelEdit">
            <template slot="title">
                <div class="rcal-modal-title">
                    <span>{{ editing ? 'Editar Reserva' : 'Reserva' }}</span>
                    <span v-if="detail" class="rcal-modal-badge" :class="'mbadge-' + (detail.status || 'default')">{{ getStatusLabel(detail.status) }}</span>
                </div>
            </template>

            <div v-loading="loadingDetail">
                <!-- VIEW MODE -->
                <div v-if="!editing && detail" class="rcal-detail">
                    <div class="rcal-det-section">
                        <div class="rcal-det-title">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                            Cliente
                        </div>
                        <div class="rcal-det-grid">
                            <div class="rcal-det-field"><label>Nombre</label><span>{{ detail.customer?.name || detail.customer_name || '—' }}</span></div>
                            <div class="rcal-det-field"><label>Documento</label><span>{{ detail.customer?.number || detail.customer_number || '—' }}</span></div>
                            <div class="rcal-det-field"><label>Teléfono</label><span>{{ detail.customer?.telephone || detail.customer_telephone || '—' }}</span></div>
                            <div class="rcal-det-field"><label>Dirección</label><span>{{ detail.customer?.address || detail.customer_address || '—' }}</span></div>
                        </div>
                    </div>
                    <div class="rcal-det-section">
                        <div class="rcal-det-title">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                            Estadía
                        </div>
                        <div class="rcal-det-grid">
                            <div class="rcal-det-field"><label>Habitación</label><span>{{ detail.room?.name || detail.room_name }}</span></div>
                            <div class="rcal-det-field"><label>Categoría</label><span>{{ detail.room?.category || detail.room_category }}</span></div>
                            <div class="rcal-det-field"><label>Tarifa</label><span>{{ detail.rate?.rate_description || '—' }} <small v-if="detail.rate?.rental_price">· S/ {{ Number(detail.rate.rental_price).toFixed(2) }}</small></span></div>
                            <div class="rcal-det-field"><label>Check-in</label><span>{{ detail.dates?.input_date || detail.start_date }} {{ (detail.dates?.input_time || detail.input_time || '').slice(0,5) }}</span></div>
                            <div class="rcal-det-field"><label>Check-out</label><span>{{ detail.dates?.output_date || detail.end_date }} {{ (detail.dates?.output_time || detail.output_time || '').slice(0,5) }}</span></div>
                            <div class="rcal-det-field"><label>Noches</label><span>{{ detail.dates?.duration || detail.duration }}</span></div>
                            <div class="rcal-det-field"><label>Adultos / Niños</label><span>{{ detail.adults ?? '—' }} / {{ detail.children ?? '—' }}</span></div>
                            <div class="rcal-det-field"><label>Toallas</label><span>{{ detail.towels ?? '—' }}</span></div>
                            <div class="rcal-det-field"><label>Placa</label><span>{{ detail.license_plate || '—' }}</span></div>
                            <div class="rcal-det-field"><label>Motivo</label><span>{{ getTravelReasonLabel(detail.travel_reason) }}</span></div>
                            <div class="rcal-det-field"><label>Origen de la reserva</label><span>{{ getReservationOriginLabel(detail.reservation_origin) }}</span></div>
                            <div class="rcal-det-field rcal-det-price"><label>Total</label><span>S/ {{ Number(detail.totals?.total ?? detail.total ?? 0).toFixed(2) }}</span></div>
                            <div class="rcal-det-field"><label>Pagado</label><span>S/ {{ Number(detail.totals?.paid ?? 0).toFixed(2) }}</span></div>
                            <div class="rcal-det-field">
                                <label>Saldo</label>
                                <span class="rcal-det-debt" :class="'debt-' + (detail.totals?.payment_state || 'unpaid')">
                                    <template v-if="Number(detail.totals?.debt) > 0">Debe S/ {{ Number(detail.totals.debt).toFixed(2) }}</template>
                                    <template v-else>Pagado ✓</template>
                                </span>
                            </div>
                        </div>
                    </div>
                    <div class="rcal-det-section" v-if="detail.notes">
                        <div class="rcal-det-title">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
                            Notas
                        </div>
                        <p class="rcal-det-notes">{{ detail.notes }}</p>
                    </div>
                </div>

                <!-- EDIT MODE -->
                <div v-else-if="editing" class="rcal-edit">
                    <div class="rcal-det-section">
                        <div class="rcal-det-title">Cliente</div>
                        <div class="rcal-edit-grid">
                            <el-form-item label="Nombre" required class="rcal-edit-field">
                                <el-input v-model="editForm.customer.name" size="small" placeholder="Nombre del cliente" />
                            </el-form-item>
                            <el-form-item label="Documento" class="rcal-edit-field">
                                <el-input v-model="editForm.customer.number" size="small" />
                            </el-form-item>
                            <el-form-item label="Teléfono" class="rcal-edit-field">
                                <el-input v-model="editForm.customer.telephone" size="small" />
                            </el-form-item>
                            <el-form-item label="Email" class="rcal-edit-field">
                                <el-input v-model="editForm.customer.email" size="small" />
                            </el-form-item>
                            <el-form-item label="Dirección" class="rcal-edit-field rcal-edit-field-wide">
                                <el-input v-model="editForm.customer.address" size="small" />
                            </el-form-item>
                        </div>
                    </div>
                    <div class="rcal-det-section">
                        <div class="rcal-det-title">Estadía</div>
                        <div class="rcal-edit-grid">
                            <el-form-item label="Habitación" required class="rcal-edit-field">
                                <el-select v-model="editForm.hotel_room_id" size="small" filterable @change="onEditRoomChange" style="width:100%">
                                    <el-option v-for="r in rooms" :key="r.id" :value="r.id" :label="r.name"></el-option>
                                </el-select>
                            </el-form-item>
                            <el-form-item label="Tarifa" required class="rcal-edit-field">
                                <el-select v-model="editForm.hotel_rate_id" size="small" @change="onEditRateChange" :disabled="!editForm.hotel_room_id" style="width:100%">
                                    <el-option v-for="rt in editForm._availableRates" :key="rt.hotel_rate_id" :value="rt.hotel_rate_id"
                                               :label="`${rt.rate_description} — S/ ${Number(rt.price).toFixed(2)}`"></el-option>
                                </el-select>
                            </el-form-item>
                            <el-form-item label="Check-in" required class="rcal-edit-field">
                                <el-date-picker v-model="editForm.input_date" type="date" size="small" value-format="yyyy-MM-dd" placeholder="Fecha" style="width:100%" @change="recomputeDuration"></el-date-picker>
                            </el-form-item>
                            <el-form-item label="Hora ingreso" class="rcal-edit-field">
                                <el-time-select v-model="editForm.input_time" size="small" :picker-options="{ start: '00:00', step: '00:15', end: '23:45' }" placeholder="--:--" style="width:100%"></el-time-select>
                            </el-form-item>
                            <el-form-item label="Check-out" required class="rcal-edit-field">
                                <el-date-picker v-model="editForm.output_date" type="date" size="small" value-format="yyyy-MM-dd" placeholder="Fecha" style="width:100%" @change="recomputeDuration"></el-date-picker>
                            </el-form-item>
                            <el-form-item label="Hora salida" class="rcal-edit-field">
                                <el-time-select v-model="editForm.output_time" size="small" :picker-options="{ start: '00:00', step: '00:15', end: '23:45' }" placeholder="--:--" style="width:100%"></el-time-select>
                            </el-form-item>
                            <el-form-item label="Noches" class="rcal-edit-field">
                                <el-input-number v-model="editForm.duration" :min="1" size="small" controls-position="right" style="width:100%"></el-input-number>
                            </el-form-item>
                            <el-form-item label="Adultos" class="rcal-edit-field">
                                <el-input-number v-model="editForm.adults" :min="0" size="small" controls-position="right" style="width:100%"></el-input-number>
                            </el-form-item>
                            <el-form-item label="Niños" class="rcal-edit-field">
                                <el-input-number v-model="editForm.children" :min="0" size="small" controls-position="right" style="width:100%"></el-input-number>
                            </el-form-item>
                            <el-form-item label="Toallas" class="rcal-edit-field">
                                <el-input-number v-model="editForm.towels" :min="0" size="small" controls-position="right" style="width:100%"></el-input-number>
                            </el-form-item>
                            <el-form-item label="Placa" class="rcal-edit-field">
                                <el-input v-model="editForm.license_plate" size="small" placeholder="—" @input="v => editForm.license_plate = (v || '').toUpperCase()"></el-input>
                            </el-form-item>
                            <el-form-item label="Motivo del viaje" class="rcal-edit-field">
                                <el-select v-model="editForm.travel_reason" size="small" clearable style="width:100%">
                                    <el-option v-for="r in travelReasons" :key="r.value" :value="r.value" :label="r.label"></el-option>
                                </el-select>
                            </el-form-item>
                            <el-form-item label="Origen de la reserva" class="rcal-edit-field">
                                <el-select v-model="editForm.reservation_origin" size="small" clearable style="width:100%">
                                    <el-option v-for="o in reservationOrigins" :key="o.value" :value="o.value" :label="o.label"></el-option>
                                </el-select>
                            </el-form-item>
                            <el-form-item label="Notas" class="rcal-edit-field rcal-edit-field-wide">
                                <el-input v-model="editForm.notes" type="textarea" :rows="2" size="small" placeholder="Observaciones..."></el-input>
                            </el-form-item>
                        </div>
                    </div>
                </div>
            </div>

            <div slot="footer" class="rcal-modal-footer">
                <template v-if="!editing">
                    <el-button size="small" @click="showDetail = false">Cerrar</el-button>
                    <el-button size="small" type="warning"
                               v-if="canGenerateSaleNote"
                               :loading="generatingSaleNote"
                               @click="generateSaleNote">
                        Nota de venta
                    </el-button>
                    <!-- Clic = constancia con precios; menú = sin precios -->
                    <el-dropdown v-if="detail && detail.id"
                                 split-button size="small" type="primary"
                                 @click="openReservationVoucher(true)"
                                 @command="onVoucherCommand">
                        Constancia PDF
                        <el-dropdown-menu slot="dropdown">
                            <el-dropdown-item command="no-prices">Sin precios</el-dropdown-item>
                            <el-dropdown-item command="wa-no-prices">Enviar por WhatsApp sin precios</el-dropdown-item>
                        </el-dropdown-menu>
                    </el-dropdown>
                    <el-button v-if="detail && detail.id" size="small" type="success" icon="el-icon-chat-dot-round"
                               :loading="sendingVoucherWa" @click="sendVoucherWhatsapp(true)">
                        Enviar por WhatsApp
                    </el-button>
                    <el-button size="small" type="danger"
                               v-if="isEditableStatus(detail && detail.status)"
                               @click="deleteReservation(detail)"
                               :loading="deleting">
                        Eliminar
                    </el-button>
                    <el-button size="small" type="warning" plain
                               v-if="canMoveRoom(detail)"
                               @click="openMoveRoom(detail)">
                        Cambiar habitación
                    </el-button>
                    <el-button size="small"
                               v-if="isEditableStatus(detail && detail.status)"
                               @click="goToEditMode(detail)">
                        Editar
                    </el-button>
                    <el-button size="small" type="primary"
                               v-if="isEditableStatus(detail && detail.status)"
                               @click="goToEdit(detail)">
                        Gestionar
                    </el-button>
                </template>
                <template v-else>
                    <el-button size="small" @click="cancelEdit">Cancelar</el-button>
                    <el-button size="small" type="primary" :loading="saving" @click="saveEdit">Guardar cambios</el-button>
                </template>
            </div>
        </el-dialog>

        <!-- Cambiar de habitación una reserva (también se puede arrastrar la barra) -->
        <el-dialog :visible.sync="moveRoom.visible" title="Cambiar habitación" width="420px" append-to-body>
            <p class="mb-2" v-if="moveRoom.res">
                Reserva de <b>{{ moveRoom.res.customer_name || (moveRoom.res.customer && moveRoom.res.customer.name) }}</b>,
                ahora en <b>{{ roomNameById(moveRoom.res.hotel_room_id || (moveRoom.res.room && moveRoom.res.room.id)) }}</b>.
            </p>
            <el-select v-model="moveRoom.targetId" filterable placeholder="Nueva habitación" style="width:100%">
                <el-option v-for="r in moveRoomOptions" :key="r.id" :value="r.id"
                           :label="r.name + (r.category && r.category.description ? ' — ' + r.category.description : '')"></el-option>
            </el-select>
            <p class="text-muted small mt-2 mb-0">Se mantienen las fechas y el precio de la reserva.</p>
            <span slot="footer">
                <el-button @click="moveRoom.visible = false">Cancelar</el-button>
                <el-button type="primary" :loading="moving" :disabled="!moveRoom.targetId" @click="confirmMoveRoom(moveRoom.res, moveRoom.targetId)">Cambiar</el-button>
            </span>
        </el-dialog>

        <!-- Room Selection Dialog -->
        <el-dialog :visible.sync="showReservationPopup" width="1450px" custom-class="rcal-modal rcal-modal-compact" :show-close="true" append-to-body>
            <template slot="title">
                <div class="rcal-modal-title">
                    <span>Seleccionar Habitación</span>
                </div>
            </template>
            <div class="room-selection-grid">
                <div v-for="room in reservationRooms" :key="room.id" class="room-card room-card-compact" @click="selectRoomForReservation(room)">
                    <div class="room-card-header">
                        <h4>{{ room.name }}</h4>
                        <span class="room-category">{{ room.category?.description || 'Sin categoría' }}</span>
                    </div>
                    <div class="room-card-body">
                        <p class="room-status" :class="'status-' + room.status.toLowerCase()">
                            {{ room.status === 'DISPONIBLE' ? 'Disponible' : room.status }}
                        </p>
                        <p class="room-price" v-if="room.category?.price">
                            S/ {{ parseFloat(room.category.price).toFixed(2) }}
                        </p>
                    </div>
                </div>
            </div>
            <div slot="footer" class="rcal-modal-footer">
                <el-button size="small" @click="closeReservationPopup">Cancelar</el-button>
            </div>
        </el-dialog>

        <!-- Action Choice Dialog: Reservar / Mantenimiento -->
        <el-dialog :visible.sync="showActionChoice" width="440px" custom-class="rcal-modal" :show-close="true" append-to-body @close="cancelActionChoice">
            <template slot="title">
                <div class="rcal-modal-title">
                    <span>{{ actionStep === 'maintenance' ? 'Poner en mantenimiento' : '¿Qué deseas hacer?' }}</span>
                </div>
            </template>

            <div v-if="pendingSelection" class="rcal-action-body">
                <div class="rcal-action-info">
                    <span class="rcal-action-room">{{ pendingSelection.room.name }}</span>
                    <span class="rcal-action-range">{{ pendingSelectionRangeLabel }}</span>
                </div>

                <!-- Paso 1: elegir acción -->
                <template v-if="actionStep === 'choose'">
                    <button class="rcal-action-opt rcal-action-reserve" @click="chooseReserve">
                        <span class="rcal-action-ico">📅</span>
                        <span class="rcal-action-txt">
                            <b>Reservar</b>
                            <small>Registrar una reserva para estas fechas</small>
                        </span>
                    </button>
                    <button class="rcal-action-opt rcal-action-maint" @click="actionStep = 'maintenance'">
                        <span class="rcal-action-ico">🔧</span>
                        <span class="rcal-action-txt">
                            <b>Poner en mantenimiento</b>
                            <small>La habitación no estará disponible en estas fechas</small>
                        </span>
                    </button>
                </template>

                <!-- Paso 2: detalle de mantenimiento -->
                <template v-else>
                    <el-form-item label="Motivo (opcional)">
                        <el-input v-model="maintenanceReason" type="textarea" :rows="2" size="small"
                                  placeholder="Ej: pintura, reparación de aire acondicionado..."></el-input>
                    </el-form-item>
                    <p class="rcal-action-hint">
                        La habitación quedará en <b>MANTENIMIENTO</b> y volverá a estar
                        <b>disponible</b> automáticamente al terminar el periodo.
                    </p>
                </template>
            </div>

            <div slot="footer" class="rcal-modal-footer">
                <template v-if="actionStep === 'choose'">
                    <el-button size="small" @click="cancelActionChoice">Cancelar</el-button>
                </template>
                <template v-else>
                    <el-button size="small" @click="actionStep = 'choose'">Atrás</el-button>
                    <el-button size="small" type="warning" :loading="savingMaintenance" @click="confirmMaintenance">
                        Confirmar mantenimiento
                    </el-button>
                </template>
            </div>
        </el-dialog>

        <!-- Reporte de reservas en PDF o Excel (por día o por rango, con filtros) -->
        <el-dialog :visible.sync="showExport" width="560px" custom-class="rcal-modal" :show-close="true" append-to-body>
            <template slot="title">
                <div class="rcal-modal-title"><span>Exportar reporte de reservas</span></div>
            </template>

            <div class="rcal-export-body">
                <!-- Alcance: un día concreto o un rango -->
                <div class="rcal-export-tabs">
                    <button class="rcal-export-tab" :class="{ active: exportForm.mode === 'day' }" @click="setExportMode('day')">Por día</button>
                    <button class="rcal-export-tab" :class="{ active: exportForm.mode === 'range' }" @click="setExportMode('range')">Por rango</button>
                </div>

                <div class="rcal-export-row" v-if="exportForm.mode === 'day'">
                    <label>Día</label>
                    <el-date-picker v-model="exportForm.start" type="date" size="small" style="width:100%"
                                    value-format="yyyy-MM-dd" placeholder="Selecciona el día"
                                    :clearable="false"></el-date-picker>
                </div>

                <div class="rcal-export-row rcal-export-row-2" v-else>
                    <div>
                        <label>Desde</label>
                        <el-date-picker v-model="exportForm.start" type="date" size="small" style="width:100%"
                                        value-format="yyyy-MM-dd" placeholder="Desde" :clearable="false"></el-date-picker>
                    </div>
                    <div>
                        <label>Hasta</label>
                        <el-date-picker v-model="exportForm.end" type="date" size="small" style="width:100%"
                                        value-format="yyyy-MM-dd" placeholder="Hasta" :clearable="false"></el-date-picker>
                    </div>
                </div>

                <div class="rcal-export-row">
                    <label>¿Qué reservas incluir?</label>
                    <el-select v-model="exportForm.date_field" size="small" style="width:100%">
                        <el-option value="input"   label="Llegadas — ingresan en la fecha"></el-option>
                        <el-option value="output"  label="Salidas — salen en la fecha"></el-option>
                        <el-option value="stay"    label="Alojados — están hospedados en la fecha"></el-option>
                        <el-option value="created" label="Registradas — se crearon en la fecha"></el-option>
                    </el-select>
                    <small class="rcal-export-hint">{{ exportCriterionHint }}</small>
                </div>

                <div class="rcal-export-row rcal-export-row-2">
                    <div>
                        <label>Tipo de habitación</label>
                        <el-select v-model="exportForm.category_id" size="small" style="width:100%" clearable placeholder="Todos">
                            <el-option v-for="c in categories" :key="c.id" :value="c.id" :label="c.description"></el-option>
                        </el-select>
                    </div>
                    <div>
                        <label>Habitación</label>
                        <el-select v-model="exportForm.room_id" size="small" style="width:100%" clearable filterable placeholder="Todas">
                            <el-option v-for="r in rooms" :key="r.id" :value="r.id" :label="r.name"></el-option>
                        </el-select>
                    </div>
                </div>

                <div class="rcal-export-row rcal-export-row-2">
                    <div>
                        <label>Estado</label>
                        <el-select v-model="exportForm.status" size="small" style="width:100%" clearable placeholder="Todos">
                            <el-option value="INICIADO" label="En curso"></el-option>
                            <el-option value="FINALIZADO" label="Finalizado"></el-option>
                        </el-select>
                    </div>
                    <div>
                        <label>Estado de pago</label>
                        <el-select v-model="exportForm.payment_state" size="small" style="width:100%" clearable placeholder="Todos">
                            <el-option value="paid" label="Pagado"></el-option>
                            <el-option value="partial" label="Adelanto / parcial"></el-option>
                            <el-option value="unpaid" label="Sin pagar"></el-option>
                        </el-select>
                    </div>
                </div>

                <div class="rcal-export-row">
                    <label>Medio de reserva</label>
                    <el-select v-model="exportForm.origin" size="small" style="width:100%" clearable placeholder="Todos">
                        <el-option v-for="o in reservationOrigins" :key="o.value" :value="o.value" :label="o.label"></el-option>
                    </el-select>
                </div>
            </div>

            <div slot="footer" class="rcal-modal-footer">
                <el-button size="small" @click="showExport = false">Cancelar</el-button>
                <el-button size="small" @click="downloadExport('xlsx')">
                    <i class="fa fa-file-excel-o"></i> Excel
                </el-button>
                <el-button size="small" type="primary" @click="downloadExport('pdf')">
                    <i class="fa fa-file-pdf-o"></i> Descargar PDF
                </el-button>
            </div>
        </el-dialog>

        <!-- Opciones de la nota de venta generada desde el detalle de la reserva
             (mismo modal que aparece al emitir una NV desde el checkout). -->
        <sale-note-options :recordId="saleNoteId"
                           :showClose="true"
                           :showDialog.sync="showDialogSaleNoteOptions">
        </sale-note-options>

    </div>
</template>

<script>
import SaleNoteOptions from "@views/sale_notes/partials/options.vue";

export default {
    components: {
        SaleNoteOptions,
    },
    data() {
        return {
            // View
            viewMode: 'calendar',
            periodMode: 'fortnight', // 'day' | 'week' | 'fortnight' | 'month'
            visibleDays: 15,
            dayCellWidth: 90,
            hourCellWidth: 80,
            roomColWidth: 160,
            startDate: null,
            dateRange: null,
            days: [],
            // Data
            rooms: [],
            filteredRooms: [],
            categories: [],
            reservations: [],
            maintenances: [],
            roomRates: {},
            dailySalesTotals: {},
            categoryDailySales: {},
            // Filters
            selectedCategory: null,
            searchOpen: false,
            sendingVoucherWa: false,
            searchQuery: '',
            collapsedCategories: {},
            // Detail
            loading: false,
            showDetail: false,
            detail: null,
            deleting: false,
            loadingDetail: false,
            editing: false,
            // Mover una reserva a otra habitación (arrastrando o desde el detalle)
            draggedBar: null,
            dragOverRoomId: null,
            moving: false,
            moveRoom: { visible: false, res: null, targetId: null },
            saving: false,
            editForm: this.emptyEditForm(),
            // Nota de venta emitida desde el detalle de la reserva
            generatingSaleNote: false,
            saleNoteId: null,
            showDialogSaleNoteOptions: false,
            // New reservation popup
            showReservationPopup: false,
            selectedRoom: null,
            // Action choice (reservar / mantenimiento) tras seleccionar días
            showActionChoice: false,
            actionStep: 'choose', // 'choose' | 'maintenance'
            pendingSelection: null,
            maintenanceReason: '',
            savingMaintenance: false,
            // Drag-to-select range (arrastrar varios días para crear reserva)
            dragging: false,
            dragRoom: null,
            dragStartIdx: null,
            dragEndIdx: null,
            // Color assignment
            barColorIndex: {},
            // Catálogos
            travelReasons: [
                { value: 'visita',   label: 'Visita' },
                { value: 'trabajo',  label: 'Trabajo' },
                { value: 'estudio',  label: 'Estudio' },
                { value: 'religion', label: 'Religión' },
                { value: 'salud',    label: 'Salud' },
                { value: 'compras',  label: 'Compras' },
                { value: 'otros',    label: 'Otros' },
            ],
            // Medio por el que se realizó la reserva.
            reservationOrigins: [
                { value: 'whatsapp',   label: 'WhatsApp' },
                { value: 'correo',     label: 'Correo' },
                { value: 'celular',    label: 'Celular' },
                { value: 'presencial', label: 'Presencial' },
                { value: 'web',        label: 'Web' },
            ],
            // Exportación del reporte de reservas
            showExport: false,
            exportForm: {
                mode: 'day',            // 'day' | 'range'
                start: null,
                end: null,
                date_field: 'input',    // llegadas del día por defecto
                category_id: null,
                room_id: null,
                status: null,
                payment_state: null,
                origin: null,
            },
        }
    },
    computed: {
        moveRoomOptions() {
            const res = this.moveRoom.res
            const current = res ? String(res.hotel_room_id || (res.room && res.room.id)) : null
            return (this.rooms || []).filter(r => String(r.id) !== current && r.status !== 'MANTENIMIENTO')
        },
        exportCriterionHint() {
            const hints = {
                input:   'Reservas cuya fecha de INGRESO cae en el periodo (llegadas del día).',
                output:  'Reservas cuya fecha de SALIDA cae en el periodo (salidas del día).',
                stay:    'Reservas que ocupan la habitación durante el periodo, aunque hayan entrado antes.',
                created: 'Reservas registradas en el sistema durante el periodo.',
            }
            return hints[this.exportForm.date_field] || ''
        },
        // La nota de venta solo se ofrece cuando la reserva está saldada
        // (payment_state 'paid' = deuda <= 0, ver computeReservationPayment).
        canGenerateSaleNote() {
            if (!this.detail || this.editing) return false
            const totals = this.detail.totals || {}
            return totals.payment_state === 'paid' && Number(totals.total || 0) > 0
        },
        monthTitle() {
            if (!this.days.length) return ''
            const first = this.days[0].date
            const last = this.days[this.days.length - 1].date
            if (this.periodMode === 'day') {
                const t = first.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
                return t.charAt(0).toUpperCase() + t.slice(1)
            }
            const mOpts = { month: 'long', year: 'numeric' }
            if (first.getMonth() === last.getMonth()) {
                let t = first.toLocaleDateString('es-ES', mOpts)
                return t.charAt(0).toUpperCase() + t.slice(1)
            }
            const m1 = first.toLocaleDateString('es-ES', { month: 'long' })
            const m2 = last.toLocaleDateString('es-ES', mOpts)
            return (m1.charAt(0).toUpperCase() + m1.slice(1)) + ' — ' + (m2.charAt(0).toUpperCase() + m2.slice(1))
        },
        roomGroups() {
            const groups = []
            const catMap = {}
            const rooms = this.searchQuery
                ? this.filteredRooms.filter(r => {
                    const q = this.searchQuery.toLowerCase()
                    if (r.name.toLowerCase().includes(q)) return true
                    // Check if any reservation in this room matches the search
                    return this.reservations.some(res =>
                        res.hotel_room_id == r.id && res.customer_name.toLowerCase().includes(q)
                    )
                })
                : this.filteredRooms

            rooms.forEach(room => {
                const catId = room.hotel_category_id || 0
                const catName = room.category ? room.category.description : 'Sin categoría'
                if (!catMap[catId]) {
                    catMap[catId] = { id: catId, name: catName, rooms: [] }
                    groups.push(catMap[catId])
                }
                catMap[catId].rooms.push(room)
            })
            return groups
        },
        reservationRooms() {
            return [...this.filteredRooms]
        },

        /* ── Índices memoizados para el render ──
         * Antes los métodos getDayAvailability / getCategoryDayStats /
         * getRoomBars se ejecutaban por celda EN CADA render, recorriendo
         * habitaciones × reservas y re-parseando fechas. Eso hacía la vista
         * muy lenta. Ahora se precalcula todo una sola vez por cambio de
         * datos (reservas/habitaciones/días) y el template solo hace lookups.
         */
        visibleRange() {
            const ws = new Date(this.startDate); ws.setHours(0, 0, 0, 0)
            const we = new Date(ws); we.setDate(ws.getDate() + this.visibleDays - 1)
            return { wsT: ws.getTime(), weT: we.getTime() }
        },
        // Reservas con fechas ya parseadas a milisegundos (evita re-parsear
        // strings dentro de los bucles de render).
        parsedReservations() {
            return this.reservations.map(r => {
                const s = this.parseDate(r.start_date)
                const e = this.parseDate(r.end_date)
                return { res: r, roomId: String(r.hotel_room_id), sT: s.getTime(), eT: e.getTime() }
            })
        },
        // dateStr -> Set de habitaciones ocupadas ese día (solo filteredRooms).
        occupiedRoomsByDay() {
            const map = {}
            const dayList = this.days.map(d => ({ key: d.dateStr, t: d.date.getTime() }))
            dayList.forEach(d => { map[d.key] = new Set() })
            const roomIdSet = new Set(this.filteredRooms.map(r => String(r.id)))
            this.parsedReservations.forEach(p => {
                if (!roomIdSet.has(p.roomId)) return
                for (let i = 0; i < dayList.length; i++) {
                    const t = dayList[i].t
                    if (t >= p.sT && t <= p.eT) map[dayList[i].key].add(p.roomId)
                }
            })
            return map
        },
        dayAvailabilityMap() {
            const total = this.filteredRooms.length
            const map = {}
            this.days.forEach(d => {
                const set = this.occupiedRoomsByDay[d.dateStr]
                const occupied = total && set ? set.size : 0
                map[d.dateStr] = {
                    available: total - occupied,
                    occupied,
                    pct: total ? (occupied / total) * 100 : 0,
                }
            })
            return map
        },
        // `${group.id}_${dateStr}` -> { available, occupied } por categoría/día.
        categoryStatsByDay() {
            const map = {}
            this.roomGroups.forEach(group => {
                const ids = group.rooms.map(r => String(r.id))
                const total = group.rooms.length
                this.days.forEach(d => {
                    const occSet = this.occupiedRoomsByDay[d.dateStr]
                    let occupied = 0
                    if (occSet) ids.forEach(id => { if (occSet.has(id)) occupied++ })
                    map[`${group.id}_${d.dateStr}`] = { available: total - occupied, occupied }
                })
            })
            return map
        },
        // roomId -> array de barras ya posicionadas para el rango visible.
        barsByRoom() {
            const { wsT, weT } = this.visibleRange
            const barColors = [
                'bar-sky', 'bar-teal', 'bar-emerald', 'bar-amber',
                'bar-rose', 'bar-violet', 'bar-lime', 'bar-orange'
            ]
            const map = {}
            this.parsedReservations.forEach(p => {
                const r = p.res
                if (p.eT < wsT || p.sT > weT) return
                const visStartT = p.sT < wsT ? wsT : p.sT
                const visEndT = p.eT > weT ? weT : p.eT
                const startIdx = Math.round((visStartT - wsT) / 864e5)
                const span = Math.round((visEndT - visStartT) / 864e5) + 1
                const leftPx = startIdx * this.dayCellWidth + 2
                const widthPx = span * this.dayCellWidth - 4
                // Color determinista por id de reserva: estable entre renders y
                // navegaciones, sin mutar estado durante el render.
                const colorClass = barColors[(parseInt(r.id, 10) || 0) % barColors.length]
                if (!map[p.roomId]) map[p.roomId] = []
                map[p.roomId].push({
                    ...r,
                    colorClass,
                    isMultiGuest: false,
                    style: { left: leftPx + 'px', width: widthPx + 'px' },
                    _s: startIdx, _e: startIdx + span - 1,
                })
            })
            // Dos estadías que caen en el mismo día (p. ej. una de madrugada y
            // otra en la noche) se dibujaban una encima de otra y la de abajo
            // quedaba tapada. Se apilan en carriles dentro de la fila.
            Object.keys(map).forEach(roomId => {
                const bars = map[roomId].sort((a, b) => a._s - b._s || a._e - b._e)
                let cluster = [], clusterEnd = -1
                const flush = () => {
                    const laneEnds = []
                    cluster.forEach(b => {
                        let lane = laneEnds.findIndex(e => e < b._s)
                        if (lane === -1) { lane = laneEnds.length; laneEnds.push(b._e) } else laneEnds[lane] = b._e
                        b._lane = lane
                    })
                    const n = laneEnds.length
                    if (n > 1) {
                        const h = Math.floor(32 / n)
                        cluster.forEach(b => {
                            b.style = { ...b.style, top: (3 + b._lane * h) + 'px', bottom: 'auto', height: (h - 1) + 'px' }
                            b.isStacked = true
                        })
                    }
                    cluster = []
                }
                bars.forEach(b => {
                    if (cluster.length && b._s > clusterEnd) flush()
                    cluster.push(b)
                    clusterEnd = Math.max(clusterEnd, b._e)
                })
                if (cluster.length) flush()
            })
            return map
        },
        // roomId -> barras de mantenimiento posicionadas para el rango visible.
        maintenanceBarsByRoom() {
            const { wsT, weT } = this.visibleRange
            const map = {}
            this.maintenances.forEach(m => {
                const sT = this.parseDate(m.start_date).getTime()
                const eT = this.parseDate(m.end_date).getTime()
                if (eT < wsT || sT > weT) return
                const visStartT = sT < wsT ? wsT : sT
                const visEndT = eT > weT ? weT : eT
                const startIdx = Math.round((visStartT - wsT) / 864e5)
                const span = Math.round((visEndT - visStartT) / 864e5) + 1
                const leftPx = startIdx * this.dayCellWidth + 2
                const widthPx = span * this.dayCellWidth - 4
                const roomId = String(m.hotel_room_id)
                if (!map[roomId]) map[roomId] = []
                map[roomId].push({ ...m, style: { left: leftPx + 'px', width: widthPx + 'px' } })
            })
            return map
        },
        // Etiqueta de fechas de la selección pendiente (para el modal de acción).
        pendingSelectionRangeLabel() {
            const p = this.pendingSelection
            if (!p) return ''
            const fmt = (day) => day.date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
            if (!p.isRange) return fmt(p.startDay)
            return fmt(p.startDay) + ' → ' + fmt(p.endDay)
        },

        /* ── Vista por horas (modo Día) ── */
        isHourly() {
            return this.periodMode === 'day'
        },
        // El único día visible en modo Día.
        selectedDay() {
            return this.days.length ? this.days[0] : null
        },
        // 24 columnas de hora (00:00 … 23:00).
        hours() {
            const now = new Date()
            const isToday = this.selectedDay && this.selectedDay.isToday
            const curH = now.getHours()
            const out = []
            for (let h = 0; h < 24; h++) {
                out.push({
                    h,
                    label: String(h).padStart(2, '0') + ':00',
                    isCurrent: !!isToday && h === curH,
                })
            }
            return out
        },
        gridMinWidth() {
            if (this.isHourly) return this.roomColWidth + 24 * this.hourCellWidth
            return this.roomColWidth + this.visibleDays * this.dayCellWidth
        },
        // roomId -> barras posicionadas por hora dentro del día seleccionado.
        hourlyBarsByRoom() {
            const map = {}
            const day = this.selectedDay
            if (!day) return map
            const dayT = day.date.getTime()
            this.parsedReservations.forEach(p => {
                // La reserva debe cubrir el día seleccionado.
                if (dayT < p.sT || dayT > p.eT) return
                const r = p.res
                // Hora de inicio: si la reserva empieza este día, su hora de
                // entrada; si viene de días anteriores, desde las 00:00.
                const startH = (p.sT === dayT) ? this.parseTimeToFloat(r.input_time, 0) : 0
                // Hora de fin: si termina este día, su hora de salida; si sigue
                // en días posteriores, hasta las 24:00.
                let endH = (p.eT === dayT) ? this.parseTimeToFloat(r.output_time, 24) : 24
                if (endH <= startH) endH = Math.min(24, startH + 0.5)
                const leftPx = startH * this.hourCellWidth + 2
                const widthPx = (endH - startH) * this.hourCellWidth - 4
                const inLbl = (p.sT === dayT) ? this.fmtTime(r.input_time) : '00:00'
                const outLbl = (p.eT === dayT) ? this.fmtTime(r.output_time) : '24:00'
                if (!map[p.roomId]) map[p.roomId] = []
                map[p.roomId].push({
                    ...r,
                    isMultiGuest: false,
                    timeLabel: inLbl + ' → ' + outLbl,
                    style: { left: leftPx + 'px', width: widthPx + 'px' },
                })
            })
            return map
        },
    },
    created() {
        // Fijar la fecha y construir los días SIN cargar (loadData hace la carga
        // de reservas una sola vez; antes goToday + loadData cargaban 2 veces).
        this.computePeriod(this.periodMode, new Date())
        this.buildDays()
        this.loadData()
    },
    mounted() {
        // Finalizar el arrastre aunque el cursor se suelte fuera de una celda
        // (p. ej. sobre una barra de reserva o fuera de la grilla).
        this._onWindowMouseUp = this.finishDrag.bind(this)
        window.addEventListener('mouseup', this._onWindowMouseUp)
    },
    beforeDestroy() {
        window.removeEventListener('mouseup', this._onWindowMouseUp)
    },
    watch: {
        // En modo "por día" el rango siempre es un único día.
        'exportForm.start'(value) {
            if (this.exportForm.mode === 'day') {
                this.exportForm.end = value
            }
        },
    },
    methods: {
        /* ── Date Helpers ── */
        parseDate(str) {
            const p = str.split('-')
            return new Date(+p[0], +p[1] - 1, +p[2])
        },
        toStr(d) {
            return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
        },
        daysBetween(a, b) {
            return Math.round((b - a) / 864e5)
        },
        isSameDay(a, b) { return a.toDateString() === b.toDateString() },
        isWeekend(d) { return d.getDay() === 0 || d.getDay() === 6 },
        // "HH:mm[:ss]" -> número decimal de horas (14:30 -> 14.5). `fallback`
        // se usa cuando no hay hora registrada.
        parseTimeToFloat(t, fallback) {
            if (!t) return fallback
            const p = String(t).split(':')
            const h = parseInt(p[0], 10)
            const m = parseInt(p[1], 10) || 0
            if (isNaN(h)) return fallback
            return h + m / 60
        },
        fmtTime(t) {
            return t ? String(t).slice(0, 5) : '--:--'
        },

        /* ── Period / Navigation ── */
        // Calcula startDate + visibleDays + ancho de celda según el modo de
        // vista (día/semana/quincena/mes), tomando `anchor` como referencia.
        computePeriod(mode, anchor) {
            const a = anchor ? new Date(anchor) : (this.startDate ? new Date(this.startDate) : new Date())
            a.setHours(0, 0, 0, 0)
            this.periodMode = mode
            if (mode === 'day') {
                this.visibleDays = 1
                this.dayCellWidth = 320
                this.startDate = a
            } else if (mode === 'week') {
                this.visibleDays = 7
                this.dayCellWidth = 150
                // Alinear al lunes de la semana del anchor
                const dow = a.getDay()
                const diff = dow === 0 ? -6 : 1 - dow
                const s = new Date(a); s.setDate(a.getDate() + diff)
                this.startDate = s
            } else if (mode === 'month') {
                this.visibleDays = new Date(a.getFullYear(), a.getMonth() + 1, 0).getDate()
                this.dayCellWidth = 48
                this.startDate = new Date(a.getFullYear(), a.getMonth(), 1)
            } else { // fortnight (quincena)
                this.visibleDays = 15
                this.dayCellWidth = 90
                // Empezar 2 días antes para que HOY quede visible cerca del borde
                const s = new Date(a); s.setDate(a.getDate() - 2)
                this.startDate = s
            }
        },
        // Rango de fechas elegido: desde..hasta (máx. 62 días para que el calendario no se trabe)
        applyDateRange(range) {
            if (!range || !range[0] || !range[1]) {
                this.dateRange = null
                this.applyPeriod('fortnight')
                return
            }
            const from = new Date(range[0] + 'T00:00:00')
            let to = new Date(range[1] + 'T00:00:00')
            let days = Math.round((to - from) / 86400000) + 1
            if (days > 62) {
                days = 62
                this.$message.info('Se muestran como máximo 62 días.')
            }
            this.periodMode = 'range'
            this.startDate = from
            this.visibleDays = Math.max(1, days)
            this.dayCellWidth = days <= 1 ? 320 : (days <= 7 ? 150 : (days <= 15 ? 90 : 48))
            this.buildDays()
            this.loadReservations()
        },
        applyPeriod(mode) {
            this.dateRange = null
            this.computePeriod(mode, this.startDate)
            this.buildDays()
            this.loadReservations()
            this.scrollToToday()
        },
        goToday() {
            this.dateRange = null
            this.computePeriod(this.periodMode === 'range' ? 'fortnight' : this.periodMode, new Date())
            this.buildDays()
            this.loadReservations()
            this.scrollToToday()
        },
        navigatePrev() { this.shiftPeriod(-1) },
        navigateNext() { this.shiftPeriod(1) },
        shiftPeriod(dir) {
            const s = new Date(this.startDate)
            if (this.periodMode === 'month') {
                const m = new Date(s.getFullYear(), s.getMonth() + dir, 1)
                this.startDate = m
                this.visibleDays = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate()
            } else {
                const step = this.periodMode === 'range' ? this.visibleDays
                    : (this.periodMode === 'day' ? 1 : (this.periodMode === 'week' ? 7 : 15))
                s.setDate(s.getDate() + dir * step)
                this.startDate = s
                if (this.periodMode === 'range') {
                    const e = new Date(s); e.setDate(s.getDate() + this.visibleDays - 1)
                    const f = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
                    this.dateRange = [f(s), f(e)]
                }
            }
            this.buildDays()
            this.loadReservations()
        },
        // Desplaza el scroll horizontal para dejar la columna de HOY a la vista.
        scrollToToday() {
            this.$nextTick(() => {
                const el = this.$refs.calScroll
                if (!el) return
                // En vista por horas, centrar la hora actual.
                if (this.isHourly) {
                    if (this.selectedDay && this.selectedDay.isToday) {
                        const curH = new Date().getHours()
                        const target = curH * this.hourCellWidth - el.clientWidth / 2 + this.roomColWidth
                        el.scrollTo({ left: Math.max(0, target), behavior: 'smooth' })
                    } else {
                        el.scrollLeft = 0
                    }
                    return
                }
                const idx = this.days.findIndex(d => d.isToday)
                if (idx < 0) { el.scrollLeft = 0; return }
                const target = idx * this.dayCellWidth - el.clientWidth / 2 + this.roomColWidth
                el.scrollTo({ left: Math.max(0, target), behavior: 'smooth' })
            })
        },
        buildDays() {
            const dayNames = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB']
            const today = new Date()
            today.setHours(0, 0, 0, 0)
            this.days = []
            for (let i = 0; i < this.visibleDays; i++) {
                const d = new Date(this.startDate)
                d.setDate(this.startDate.getDate() + i)
                this.days.push({
                    date: d,
                    dateStr: this.toStr(d),
                    shortName: dayNames[d.getDay()],
                    dayNumber: d.getDate(),
                    monthShort: d.toLocaleDateString('es-ES', { month: 'short' }).toUpperCase(),
                    isToday: this.isSameDay(d, today),
                    isWeekend: this.isWeekend(d),
                })
            }
        },

        /* ── Data Loading ── */
        async loadData() {
            await Promise.all([this.loadRooms(), this.loadCategories(), this.loadReservations()])
        },
        async loadRooms() {
            try {
                // Endpoint del calendario: solo habitaciones de la sucursal
                // actual (sin paginar). Evita mezclar habitaciones de otras
                // sucursales, que ocurría al consumir /hotels/rooms.
                const r = await this.$http.get('/hotels/reservations/calendar/rooms')
                this.rooms = this.sortRoomsByName(r.data?.data || [])
                this.filteredRooms = [...this.rooms]
            } catch (e) {
                console.error('Rooms error:', e)
            }
        },
        async loadCategories() {
            try {
                // Categorías de la sucursal actual (ver loadRooms).
                const r = await this.$http.get('/hotels/reservations/calendar/categories')
                this.categories = r.data?.data || []
            } catch (e) { this.categories = [] }
        },
        async loadReservations() {
            this.loading = true
            try {
                const endDate = new Date(this.startDate)
                endDate.setDate(this.startDate.getDate() + this.visibleDays - 1)
                const r = await this.$http.get('/hotels/reservations/calendar/events', {
                    params: { start_date: this.toStr(this.startDate), end_date: this.toStr(endDate) }
                })
                this.reservations = r.data?.data || []

                // Periodos de mantenimiento del rango visible (barras grises).
                await this.loadMaintenances()

                // Load daily sales totals for all visible days
                await this.loadDailySalesTotals()
            } catch (e) {
                console.error('Reservations error:', e)
            } finally {
                this.loading = false
            }
        },
        async loadMaintenances() {
            try {
                const endDate = new Date(this.startDate)
                endDate.setDate(this.startDate.getDate() + this.visibleDays - 1)
                const r = await this.$http.get('/hotels/reservations/calendar/maintenance', {
                    params: { start_date: this.toStr(this.startDate), end_date: this.toStr(endDate) }
                })
                this.maintenances = r.data?.data || []
            } catch (e) {
                console.error('Maintenance error:', e)
                this.maintenances = []
            }
        },
        applyFilters() {
            this.filteredRooms = this.rooms.filter(r => {
                if (this.selectedCategory && r.hotel_category_id != this.selectedCategory) return false
                return true
            })
        },
        sortRoomsByName(rooms) {
            return [...rooms].sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'es', { numeric: true, sensitivity: 'base' }))
        },
        toggleSearch() {
            this.searchOpen = !this.searchOpen
            if (this.searchOpen) {
                this.$nextTick(() => this.$refs.searchInput && this.$refs.searchInput.focus())
            } else {
                this.searchQuery = ''
            }
        },
        toggleCategory(catId) {
            this.$set(this.collapsedCategories, catId, !this.collapsedCategories[catId])
        },

        /* ── Availability Stats ── */
        getDayAvailability(day) {
            return this.dayAvailabilityMap[day.dateStr] || { available: 0, occupied: 0, pct: 0 }
        },
        getPctClass(pct) {
            if (pct >= 100) return 'pct-full'
            if (pct >= 75) return 'pct-high'
            if (pct >= 50) return 'pct-mid'
            return 'pct-low'
        },
        getCategoryDayStats(group, day) {
            const s = this.categoryStatsByDay[`${group.id}_${day.dateStr}`]
                || { available: group.rooms.length, occupied: 0 }
            return { available: s.available, price: this.getCategoryDayPrice(group, day) }
        },
        getRoomCategoryPrice(catId) {
            // Try to find price from room rates
            const room = this.rooms.find(r => r.hotel_category_id == catId)
            if (room && room.rates && room.rates.length) {
                return room.rates[0].price || 0
            }
            return 0
        },
        formatPrice(val) {
            if (!val) return '0.00'
            return Number(val).toFixed(2)
        },
        async loadDailySalesTotals() {
            // Una sola petición para todo el rango (antes era 1 por día + 1 por
            // día×categoría → decenas/cientos de requests que enlentecían la carga).
            try {
                const endDate = new Date(this.startDate)
                endDate.setDate(this.startDate.getDate() + this.visibleDays - 1)
                const response = await this.$http.get('/hotels/reservations/calendar/sales-totals', {
                    params: { start_date: this.toStr(this.startDate), end_date: this.toStr(endDate) }
                })
                const daily = response.data?.daily || {}
                const byCategory = response.data?.by_category || {}

                const dailyOut = {}
                Object.keys(daily).forEach(k => { dailyOut[k] = parseFloat(daily[k] || 0) })
                const catOut = {}
                Object.keys(byCategory).forEach(k => { catOut[k] = parseFloat(byCategory[k] || 0) })

                this.dailySalesTotals = dailyOut
                this.categoryDailySales = catOut
            } catch (e) {
                console.error('Error getting sales totals:', e)
                this.dailySalesTotals = {}
                this.categoryDailySales = {}
            }
        },
        getDaySalesTotal(day) {
            return this.dailySalesTotals[this.toStr(day.date)] || 0;
        },
        getCategoryDayPrice(group, day) {
            const key = `${this.toStr(day.date)}_${group.id}`
            return this.categoryDailySales[key] || 0;
        },

        /* ── Bar Calculation ── */
        getRoomBars(roomId) {
            // El cálculo y posicionamiento de barras ya está memoizado en el
            // computed barsByRoom; aquí solo se hace lookup.
            return this.barsByRoom[roomId] || []
        },
        getRoomHourBars(roomId) {
            return this.hourlyBarsByRoom[roomId] || []
        },
        getRoomMaintenanceBars(roomId) {
            return this.maintenanceBarsByRoom[roomId] || []
        },
        // Clic en una celda de hora (modo Día): crear reserva con fecha y hora.
        onHourCellClick(room, hour) {
            if (!this.selectedDay) return
            // Si ya hay una reserva en esa habitación a esa hora, abrir detalle.
            const dayT = this.selectedDay.date.getTime()
            const hit = this.reservations.find(r => {
                if (r.hotel_room_id != room.id) return false
                const s = this.parseDate(r.start_date), e = this.parseDate(r.end_date)
                if (dayT < s.getTime() || dayT > e.getTime()) return false
                const startH = (s.getTime() === dayT) ? this.parseTimeToFloat(r.input_time, 0) : 0
                const endH = (e.getTime() === dayT) ? this.parseTimeToFloat(r.output_time, 24) : 24
                return hour.h >= Math.floor(startH) && hour.h < Math.ceil(endH)
            })
            if (hit) { this.openDetails(hit); return }
            const params = new URLSearchParams({
                is_reservation: 'true',
                input_date: this.selectedDay.dateStr,
                input_time: hour.label,
                source: 'calendar',
                t: Date.now().toString(),
            })
            window.location.href = `/hotels/reception/${room.id}/rent?${params.toString()}`
        },
        isSearchMatch(bar) {
            const q = (this.searchQuery || '').trim().toLowerCase()
            return !!q && String(bar.customer_name || '').toLowerCase().includes(q)
        },
        getBarClass(bar) {
            // Guía de colores del calendario (simplificada). Dos grupos:
            //
            //  1) TERMINADAS — el pago ya no importa en el calendario (es historia):
            //       · Cancelada  → rojo apagado  (bars-cancelled)
            //       · Finalizada → plomo         (bars-finalized)
            //         Se unifican el checkout real y la reserva vencida: para el
            //         personal ambas son "ya terminó", y separarlas confundía.
            //
            //  2) VIVAS (reserva o estancia en curso) — el color indica el PAGO:
            //       · Pagado           → verde  (bars-paid)
            //       · Adelanto/parcial → ámbar  (bars-partial)
            //       · Sin pagar        → rojo   (bars-unpaid)
            //     Reserva futura vs estancia en curso se distinguen por patrón
            //     (rayado vs sólido) + ícono, no por color, para no multiplicar
            //     colores: bar-booking (is_reserve) / bar-stay (ya ingresó).
            const st = String(bar.status || '').toUpperCase();

            if (st === 'CANCELLED') return 'bars-cancelled';
            if (st === 'FINALIZADO' || st === 'CHECKED_OUT') return 'bars-finalized';

            const payClass = {
                paid: 'bars-paid',
                partial: 'bars-partial',
                unpaid: 'bars-unpaid',
            }[bar.payment_state] || 'bars-unpaid';

            return payClass + (bar.is_reserve ? ' bar-booking' : ' bar-stay');
        },
        // Ícono dentro de la barra: 📅 reserva futura · 🛏️ estancia en curso.
        getBarIcon(bar) {
            const st = String(bar.status || '').toUpperCase();
            if (st === 'CANCELLED') return '✕';
            if (st === 'FINALIZADO' || st === 'CHECKED_OUT') return '✓';
            return bar.is_reserve ? '📅' : '🛏️';
        },
        // Etiqueta de pago legible para el tooltip / leyenda.
        paymentLabel(state) {
            return { paid: 'Pagado', partial: 'Adelanto / parcial', unpaid: 'Sin pagar' }[state] || 'Sin pagar';
        },
        // Tooltip de la barra: cliente + tipo + estado de pago y saldo.
        getBarTitle(bar) {
            const st = String(bar.status || '').toUpperCase();
            const parts = [bar.customer_name];
            if (st === 'CANCELLED') { parts.push('Cancelada'); return parts.join(' — '); }
            if (st === 'FINALIZADO' || st === 'CHECKED_OUT') { parts.push('Finalizada'); return parts.join(' — '); }
            parts.push(bar.is_reserve ? 'Reserva' : 'En curso');
            parts.push(this.paymentLabel(bar.payment_state));
            if (Number(bar.debt) > 0) parts.push('Debe S/ ' + this.formatPrice(bar.debt));
            return parts.join(' — ');
        },

        /* ── Labels ── */
        getRoomStatusLabel(s) {
            return { DISPONIBLE: 'Disponible', OCUPADO: 'Ocupada', MANTENIMIENTO: 'Mantenimiento', LIMPIEZA: 'Limpieza' }[s] || s || ''
        },
        getRoomStatusIcon(s) {
            return { OCUPADO: '★', MANTENIMIENTO: '▲', LIMPIEZA: '×', DISPONIBLE: '□' }[s] || ''
        },
        getStatusLabel(s) {
            return { confirmed: 'Confirmada', pending: 'Pendiente', cancelled: 'Cancelada', checked_in: 'Check-in', checked_out: 'Check-out', ACTIVE: 'Activa', FINALIZADO: 'Finalizado' }[s] || s || '—'
        },
        getTravelReasonLabel(v) {
            if (!v) return '—';
            const r = this.travelReasons.find(x => x.value === v);
            return r ? r.label : v;
        },
        getReservationOriginLabel(v) {
            if (!v) return '—';
            const r = this.reservationOrigins.find(x => x.value === v);
            return r ? r.label : v;
        },
        // Cualquier reserva no finalizada es editable. El status real puede ser
        // 'INICIADO' (default), 'ACTIVE', 'confirmed', 'pending', 'checked_in', etc.
        // La única razón para bloquear edición es 'FINALIZADO'.
        isEditableStatus(status) {
            if (!status) return true;
            const s = String(status).toUpperCase();
            return s !== 'FINALIZADO' && s !== 'CANCELLED' && s !== 'CHECKED_OUT';
        },

        /* ── Drag-to-select (arrastrar varios días) ── */
        // El usuario mantiene presionado sobre una celda y arrastra: al soltar,
        // se abre la página de crear reserva con el rango de fechas marcado.
        onCellMouseDown(room, dayIdx) {
            this.dragging = true
            this.dragRoom = room
            this.dragStartIdx = dayIdx
            this.dragEndIdx = dayIdx
        },
        onCellMouseEnter(roomId, dayIdx) {
            // Solo se extiende el rango dentro de la misma fila de habitación.
            if (!this.dragging || !this.dragRoom || this.dragRoom.id !== roomId) return
            this.dragEndIdx = dayIdx
        },
        isCellSelected(roomId, dayIdx) {
            if (!this.dragging || !this.dragRoom || this.dragRoom.id !== roomId) return false
            const lo = Math.min(this.dragStartIdx, this.dragEndIdx)
            const hi = Math.max(this.dragStartIdx, this.dragEndIdx)
            return dayIdx >= lo && dayIdx <= hi
        },
        finishDrag() {
            if (!this.dragging) return
            const room = this.dragRoom
            const lo = Math.min(this.dragStartIdx, this.dragEndIdx)
            const hi = Math.max(this.dragStartIdx, this.dragEndIdx)
            // Limpiar estado del arrastre antes de navegar.
            this.dragging = false
            this.dragRoom = null
            this.dragStartIdx = null
            this.dragEndIdx = null

            if (!room) return
            const startDay = this.days[lo]
            const endDay = this.days[hi]
            if (!startDay || !endDay) return

            // Un solo día (clic sin arrastrar): comportamiento original.
            if (lo === hi) {
                this.onCellClick(room, startDay)
                return
            }

            // Rango de varios días: preguntar si reservar o poner en mantenimiento.
            this.promptCellAction(room, startDay, endDay)
        },

        /* ── Actions ── */
        onCellClick(room, day) {
            const hit = this.reservations.find(r => {
                if (r.hotel_room_id != room.id) return false
                const s = this.parseDate(r.start_date), e = this.parseDate(r.end_date)
                return day.date >= s && day.date <= e
            })
            if (hit) {
                this.openDetails(hit)
            } else {
                // No hay reserva en esta celda/día: preguntar si reservar o poner
                // la habitación en mantenimiento. No dependemos de room.status
                // (estado físico actual): una habitación OCUPADA hoy puede tener
                // días futuros libres, y la búsqueda de `hit` ya garantiza que ese
                // día concreto no tiene ninguna reserva encima.
                this.promptCellAction(room, day, day)
            }
        },

        /* ── Elección tras seleccionar días: reservar o mantenimiento ── */
        promptCellAction(room, startDay, endDay) {
            this.pendingSelection = {
                room,
                startDay,
                endDay,
                isRange: startDay.dateStr !== endDay.dateStr,
            }
            this.actionStep = 'choose'
            this.maintenanceReason = ''
            this.showActionChoice = true
        },
        cancelActionChoice() {
            this.showActionChoice = false
            this.pendingSelection = null
            this.actionStep = 'choose'
            this.maintenanceReason = ''
        },
        chooseReserve() {
            const p = this.pendingSelection
            if (!p) return
            const params = new URLSearchParams({
                is_reservation: 'true',
                input_date: p.startDay.dateStr,
                source: 'calendar',
                t: Date.now().toString(),
            })
            // Rango: output = día siguiente al último seleccionado (N celdas = N noches).
            if (p.isRange) {
                const out = new Date(p.endDay.date)
                out.setDate(out.getDate() + 1)
                params.set('output_date', this.toStr(out))
            }
            window.location.href = `/hotels/reception/${p.room.id}/rent?${params.toString()}`
        },
        async confirmMaintenance() {
            const p = this.pendingSelection
            if (!p) return
            this.savingMaintenance = true
            try {
                const r = await this.$http.post('/hotels/reservations/calendar/maintenance/store', {
                    hotel_room_id: p.room.id,
                    start_date: p.startDay.dateStr,
                    end_date: p.endDay.dateStr,
                    reason: this.maintenanceReason || null,
                })
                if (r.data?.success) {
                    this.$message.success(r.data.message || 'Mantenimiento programado.')
                    this.cancelActionChoice()
                    await this.loadRooms()
                    await this.loadReservations()
                } else {
                    this.$message.error(r.data?.message || 'No se pudo programar el mantenimiento.')
                }
            } catch (e) {
                const msg = e?.response?.data?.message || 'Error al programar el mantenimiento.'
                this.$message.error(msg)
            } finally {
                this.savingMaintenance = false
            }
        },
        confirmDeleteMaintenance(mb) {
            this.$confirm('¿Eliminar este periodo de mantenimiento? La habitación volverá a estar disponible.', 'Eliminar mantenimiento', {
                confirmButtonText: 'Eliminar',
                cancelButtonText: 'Cancelar',
                type: 'warning',
                confirmButtonClass: 'el-button--danger',
            }).then(async () => {
                try {
                    const r = await this.$http.delete(`/hotels/reservations/calendar/maintenance/${mb.id}/delete`)
                    if (r.data?.success === false) {
                        this.$message.error(r.data.message || 'No se pudo eliminar el mantenimiento.')
                        return
                    }
                    this.$message.success(r.data?.message || 'Mantenimiento eliminado.')
                    await this.loadRooms()
                    await this.loadReservations()
                } catch (e) {
                    const msg = e?.response?.data?.message || 'Error al eliminar el mantenimiento.'
                    this.$message.error(msg)
                }
            }).catch(() => { /* cancelado */ })
        },
        emptyEditForm() {
            return {
                id: null,
                customer_id: null,
                customer: { id: null, name: '', telephone: '', address: '', email: '', number: '', identity_document_type_id: null },
                hotel_room_id: null,
                hotel_rate_id: null,
                input_date: '', input_time: '',
                output_date: '', output_time: '',
                duration: 1,
                adults: 1, children: 0, quantity_persons: 1, towels: 1,
                license_plate: '', travel_reason: '', reservation_origin: '', notes: '',
                rental_price: 0,
                _availableRates: [],
            };
        },
        async openDetails(res) {
            // Abrir el modal de detalles rápidos. Desde sus botones (Gestionar /
            // Editar) se redirige a la página de recepción si hace falta.
            this.editing = false;
            this.detail = null;
            this.showDetail = true;
            this.loadingDetail = true;
            try {
                const r = await this.$http.get(`/hotels/reservations/calendar/${res.id}/details`);
                this.detail = r.data?.data || null;
                this.populateEditForm(this.detail);
            } catch (e) {
                // Fallback: usar los datos del evento que ya tenemos en el calendario.
                console.error('Error cargando detalle de reserva:', e);
                this.detail = { ...res };
                this.populateEditForm(null, res);
            } finally {
                this.loadingDetail = false;
            }
        },
        // Emite la nota de venta de la reserva y abre el modal de opciones
        // (el mismo del checkout: formatos, envío por correo/WhatsApp).
        // Constancia de reserva en PDF para enviar al huésped (se abre en otra
        // pestaña; desde ahí se descarga o se comparte).
        onVoucherCommand(cmd) {
            if (cmd === 'wa-no-prices') return this.sendVoucherWhatsapp(false)
            this.openReservationVoucher(false)
        },
        // Envía la constancia en PDF al WhatsApp del huésped (como las notas de venta).
        async sendVoucherWhatsapp(withPrices = true) {
            if (!this.detail || !this.detail.id) return
            const current = String((this.detail.customer && this.detail.customer.telephone) || this.detail.customer_telephone || '').replace(/\D/g, '')
            let phone
            try {
                const res = await this.$prompt('Celular del huésped (se le enviará la constancia en PDF):', 'Enviar constancia por WhatsApp', {
                    confirmButtonText: 'Enviar', cancelButtonText: 'Cancelar',
                    inputValue: current, inputPlaceholder: '9xxxxxxxx',
                    inputValidator: v => String(v || '').replace(/\D/g, '').length >= 9 || 'Ingrese un celular válido',
                })
                phone = res.value
            } catch (e) { return }
            this.sendingVoucherWa = true
            try {
                const { data } = await this.$http.post(`/hotels/reservations/calendar/${this.detail.id}/voucher/whatsapp`, { phone, prices: withPrices ? '1' : '0' })
                this.$message[data.success ? 'success' : 'error'](data.message || (data.success ? 'Enviado' : 'No se pudo enviar'))
            } catch (e) {
                this.$message.error((e.response && e.response.data && e.response.data.message) || 'No se pudo enviar por WhatsApp')
            } finally {
                this.sendingVoucherWa = false
            }
        },
        openReservationVoucher(withPrices = true) {
            if (!this.detail || !this.detail.id) return
            const query = withPrices ? '' : '?prices=0'
            window.open(`/hotels/reservations/calendar/${this.detail.id}/voucher${query}`, '_blank')
        },
        async generateSaleNote() {
            if (!this.detail || !this.detail.id) return
            this.generatingSaleNote = true
            try {
                const { data } = await this.$http.post(`/hotels/reception/${this.detail.id}/rent/sale-note`)
                if (!data.success) {
                    this.$message.error(data.message || 'No se pudo generar la nota de venta.')
                    return
                }
                this.$message.success(data.message || 'Nota de venta generada.')
                this.saleNoteId = data.sale_note_id
                // Se cierra el detalle para que el modal de opciones quede al
                // frente (el detalle usa append-to-body y lo taparía).
                this.showDetail = false
                this.showDialogSaleNoteOptions = true
            } catch (e) {
                const message = e.response?.data?.message || 'No se pudo generar la nota de venta.'
                this.$message.error(message)
            } finally {
                this.generatingSaleNote = false
            }
        },
        populateEditForm(detail, fallbackEvent) {
            if (detail) {
                this.editForm = {
                    id: detail.id,
                    customer_id: detail.customer?.id || null,
                    customer: {
                        id: detail.customer?.id || null,
                        name: detail.customer?.name || '',
                        telephone: detail.customer?.telephone || '',
                        address: detail.customer?.address || '',
                        email: detail.customer?.email || '',
                        number: detail.customer?.number || '',
                        identity_document_type_id: detail.customer?.identity_document_type_id || null,
                    },
                    hotel_room_id: detail.room?.id || null,
                    hotel_rate_id: detail.rate?.hotel_rate_id || null,
                    input_date: detail.dates?.input_date || '',
                    input_time: (detail.dates?.input_time || '').slice(0,5),
                    output_date: detail.dates?.output_date || '',
                    output_time: (detail.dates?.output_time || '').slice(0,5),
                    duration: detail.dates?.duration || 1,
                    adults: detail.adults ?? 1,
                    children: detail.children ?? 0,
                    quantity_persons: detail.quantity_persons ?? 1,
                    towels: detail.towels ?? 1,
                    license_plate: detail.license_plate || '',
                    travel_reason: detail.travel_reason || '',
                    reservation_origin: detail.reservation_origin || '',
                    notes: detail.notes || '',
                    rental_price: detail.rate?.rental_price || 0,
                    _availableRates: detail.room?.rates || [],
                };
            } else if (fallbackEvent) {
                this.editForm = {
                    ...this.emptyEditForm(),
                    id: fallbackEvent.id,
                    hotel_room_id: fallbackEvent.hotel_room_id,
                    hotel_rate_id: fallbackEvent.hotel_rate_id,
                    input_date: fallbackEvent.start_date,
                    input_time: (fallbackEvent.input_time || '').slice(0,5),
                    output_date: fallbackEvent.end_date,
                    output_time: (fallbackEvent.output_time || '').slice(0,5),
                    duration: fallbackEvent.duration || 1,
                    adults: fallbackEvent.adults ?? 1,
                    children: fallbackEvent.children ?? 0,
                    quantity_persons: fallbackEvent.quantity_persons ?? 1,
                    towels: fallbackEvent.towels ?? 1,
                    license_plate: fallbackEvent.license_plate || '',
                    travel_reason: fallbackEvent.travel_reason || '',
                    reservation_origin: fallbackEvent.reservation_origin || '',
                    notes: fallbackEvent.notes || '',
                    customer: {
                        ...this.emptyEditForm().customer,
                        id: fallbackEvent.customer_id || null,
                        name: fallbackEvent.customer_name || '',
                        telephone: fallbackEvent.customer_telephone || '',
                        address: fallbackEvent.customer_address || '',
                        number: fallbackEvent.customer_number || '',
                    },
                    customer_id: fallbackEvent.customer_id || null,
                };
            }
        },
        startEdit() {
            this.editing = true;
            // Si la lista de tarifas no se cargó (fallback), pedirla a /room/{id}
            if (!this.editForm._availableRates?.length && this.editForm.hotel_room_id) {
                this.loadRatesForRoom(this.editForm.hotel_room_id);
            }
        },
        cancelEdit() {
            this.editing = false;
            this.populateEditForm(this.detail);
        },
        async loadRatesForRoom(roomId) {
            try {
                const r = await this.$http.get(`/hotels/rooms/${roomId}/rates`);
                this.editForm._availableRates = (r.data?.room_rates || []).map(rr => ({
                    hotel_rate_id: rr.rate?.id ?? rr.hotel_rate_id,
                    rate_description: rr.rate?.description ?? '',
                    price: parseFloat(rr.price || 0),
                }));
            } catch (e) {
                console.error('Error tarifas:', e);
                this.editForm._availableRates = [];
            }
        },
        onEditRoomChange(roomId) {
            this.editForm.hotel_rate_id = null;
            this.editForm._availableRates = [];
            if (roomId) this.loadRatesForRoom(roomId);
        },
        onEditRateChange(rateId) {
            const rate = this.editForm._availableRates.find(r => r.hotel_rate_id === rateId);
            if (rate) this.editForm.rental_price = rate.price;
        },
        recomputeDuration() {
            const a = this.parseDate(this.editForm.input_date);
            const b = this.parseDate(this.editForm.output_date);
            if (a && b && !isNaN(a) && !isNaN(b)) {
                const d = Math.max(1, this.daysBetween(a, b));
                this.editForm.duration = d;
            }
        },
        async saveEdit() {
            if (!this.editForm.id) return;
            if (!this.editForm.customer?.name) {
                this.$message.warning('El nombre del cliente es obligatorio.');
                return;
            }
            if (!this.editForm.hotel_room_id || !this.editForm.hotel_rate_id) {
                this.$message.warning('Seleccione habitación y tarifa.');
                return;
            }
            if (!this.editForm.input_date || !this.editForm.output_date) {
                this.$message.warning('Seleccione fechas de ingreso y salida.');
                return;
            }
            if (this.parseDate(this.editForm.input_date) >= this.parseDate(this.editForm.output_date)) {
                this.$message.warning('La fecha de salida debe ser posterior a la de ingreso.');
                return;
            }

            this.saving = true;
            try {
                const payload = {
                    customer_id: this.editForm.customer.id || this.editForm.customer_id,
                    customer: { ...this.editForm.customer },
                    hotel_room_id: this.editForm.hotel_room_id,
                    hotel_rate_id: this.editForm.hotel_rate_id,
                    input_date: this.editForm.input_date,
                    input_time: this.editForm.input_time || '14:00',
                    output_date: this.editForm.output_date,
                    output_time: this.editForm.output_time || '12:00',
                    duration: parseInt(this.editForm.duration, 10) || 1,
                    adults: parseInt(this.editForm.adults, 10) || 0,
                    children: parseInt(this.editForm.children, 10) || 0,
                    quantity_persons: Math.max(1, (parseInt(this.editForm.adults, 10) || 0) + (parseInt(this.editForm.children, 10) || 0)),
                    towels: parseInt(this.editForm.towels, 10) || 0,
                    license_plate: this.editForm.license_plate || null,
                    travel_reason: this.editForm.travel_reason || null,
                    reservation_origin: this.editForm.reservation_origin || null,
                    notes: this.editForm.notes || null,
                };
                const r = await this.$http.put(`/hotels/reservations/calendar/${this.editForm.id}/update`, payload);
                if (r.data?.success) {
                    this.$message.success(r.data.message || 'Reserva actualizada.');
                    this.editing = false;
                    await this.loadReservations();
                    // Refrescar el detail mostrado con los datos nuevos
                    const fresh = await this.$http.get(`/hotels/reservations/calendar/${this.editForm.id}/details`);
                    this.detail = fresh.data?.data || this.detail;
                    this.populateEditForm(this.detail);
                } else {
                    this.$message.error(r.data?.message || 'No se pudo actualizar la reserva.');
                }
            } catch (e) {
                const msg = e?.response?.data?.message || 'Error al actualizar la reserva.';
                this.$message.error(msg);
            } finally {
                this.saving = false;
            }
        },
        goToEdit(res) {
            if (res.status === 'ACTIVE' || res.status === 'checked_in') {
                window.location.href = `/hotels/reception/${res.id}/rent/checkout`
            } else {
                window.location.href = `/hotels/reception/${res.hotel_room_id}/rent`
            }
        },
        /* ── Cambiar de habitación una reserva ── */
        // Solo reservas que aún no ingresaron: una estadía en curso se cambia
        // desde Recepción (deja historial y mueve los cargos).
        canMoveRoom(res) {
            if (!res || !res.is_reserve) return false
            const st = String(res.status || '').toUpperCase()
            return !['CANCELLED', 'FINALIZADO', 'CHECKED_OUT'].includes(st)
        },
        roomNameById(id) {
            const room = (this.rooms || []).find(r => String(r.id) === String(id))
            return room ? room.name : '-'
        },
        onBarDragStart(bar, event) {
            if (!this.canMoveRoom(bar)) {
                event.preventDefault()
                return
            }
            this.draggedBar = bar
            try {
                event.dataTransfer.effectAllowed = 'move'
                event.dataTransfer.setData('text/plain', String(bar.id))
            } catch (e) {}
        },
        onBarDragEnd() {
            this.draggedBar = null
            this.dragOverRoomId = null
        },
        onRowDragOver(room) {
            if (this.draggedBar) this.dragOverRoomId = room.id
        },
        onRowDragLeave(room) {
            if (this.dragOverRoomId === room.id) this.dragOverRoomId = null
        },
        onRowDrop(room) {
            const bar = this.draggedBar
            this.onBarDragEnd()
            if (!bar || String(bar.hotel_room_id) === String(room.id)) return
            this.confirmMoveRoom(bar, room.id)
        },
        openMoveRoom(res) {
            this.moveRoom = { visible: true, res, targetId: null }
        },
        async confirmMoveRoom(res, targetId) {
            const fromId = res.hotel_room_id || (res.room && res.room.id)
            const name = res.customer_name || (res.customer && res.customer.name) || 'la reserva'
            try {
                await this.$confirm(
                    `¿Cambiar la reserva de ${name} de la habitación ${this.roomNameById(fromId)} a la habitación ${this.roomNameById(targetId)}?`,
                    'Confirmar cambio de habitación',
                    { type: 'warning', confirmButtonText: 'Sí, cambiar', cancelButtonText: 'No' }
                )
            } catch (e) {
                return
            }
            this.moving = true
            try {
                const r = await this.$http.put(`/hotels/reservations/calendar/${res.id}/update`, { hotel_room_id: targetId })
                if (r.data && r.data.success) {
                    this.$message.success(`Reserva cambiada a la habitación ${this.roomNameById(targetId)}.`)
                    this.moveRoom.visible = false
                    await this.loadReservations()
                    if (this.showDetail && this.detail && this.detail.id === res.id) {
                        const fresh = await this.$http.get(`/hotels/reservations/calendar/${res.id}/details`)
                        this.detail = (fresh.data && fresh.data.data) || this.detail
                    }
                } else {
                    this.$message.error((r.data && r.data.message) || 'No se pudo cambiar la habitación.')
                }
            } catch (error) {
                const data = error.response && error.response.data
                this.$message.error((data && data.message) || 'No se pudo cambiar la habitación.')
            } finally {
                this.moving = false
            }
        },
        goToEditMode(res) {
            // Redirigir a la página de rent con parámetros para editar la reserva
            // sin marcar como iniciada (similar a check-in de reserva pero solo edición)
            const roomId = res.room?.id || res.hotel_room_id || res.room_id;
            console.log('goToEditMode - res:', res);
            console.log('goToEditMode - roomId:', roomId);
            
            if (!roomId) {
                console.error('No se encontró ID de habitación para la reserva:', res);
                this.$message.error('No se puede editar la reserva: no se encontró la habitación asociada');
                return;
            }
            
            const baseUrl = `/hotels/reception/${roomId}/rent`;
            const params = new URLSearchParams({
                reservation_id: res.id.toString(),
                edit_mode: 'true',
                source: 'calendar_edit',
                t: Date.now().toString()
            });
            window.location.href = `${baseUrl}?${params.toString()}`;
        },
        newReservation() {
            // Mostrar diálogo para seleccionar habitación
            this.showReservationPopup = true;
        },
        // ---- Exportación del reporte de reservas ----
        openExport() {
            // Por defecto: el día visible en el calendario (o hoy) — el uso más
            // habitual es "las reservas de hoy".
            const base = this.days && this.days.length ? this.days[0].date : new Date();
            const today = new Date();
            const inView = this.days && this.days.some(d => d.isToday);
            const day = this.toDateInput(inView ? today : base);

            this.exportForm.start = day;
            this.exportForm.end = this.days && this.days.length
                ? this.toDateInput(this.days[this.days.length - 1].date)
                : day;

            this.showExport = true;
        },
        setExportMode(mode) {
            this.exportForm.mode = mode;
            if (mode === 'day') {
                this.exportForm.end = this.exportForm.start;
            } else if (!this.exportForm.end || this.exportForm.end < this.exportForm.start) {
                this.exportForm.end = this.exportForm.start;
            }
        },
        toDateInput(date) {
            const d = new Date(date);
            const p = n => String(n).padStart(2, '0');
            return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
        },
        // `format`: 'pdf' abre la hoja lista para imprimir, 'xlsx' baja la
        // planilla. Los filtros y el rango son los mismos para los dos.
        downloadExport(format = 'pdf') {
            const f = this.exportForm;

            if (!f.start) {
                this.$message.error('Selecciona la fecha del reporte.');
                return;
            }

            const start = f.start;
            const end = f.mode === 'day' ? f.start : (f.end || f.start);

            if (end < start) {
                this.$message.error('La fecha final no puede ser anterior a la inicial.');
                return;
            }

            const params = new URLSearchParams({ start, end, date_field: f.date_field });
            ['category_id', 'room_id', 'status', 'payment_state', 'origin'].forEach(key => {
                if (f[key] !== null && f[key] !== '' && f[key] !== undefined) {
                    params.append(key, f[key]);
                }
            });

            if (format === 'pdf') {
                params.append('format', 'pdf');
            }

            window.open(`/hotels/reservations/calendar/export?${params.toString()}`, '_blank');
            this.showExport = false;
        },
        selectRoomForReservation(room) {
            this.selectedRoom = room;
            // Cerrar el diálogo de selección
            this.showReservationPopup = false;
            // Redirigir a la página de Rent para crear la reserva (en lugar de
            // abrir un modal/iframe). Al guardar, Rent.vue regresa al calendario.
            window.location.href = this.getReservationUrl(room);
        },
        closeReservationPopup() {
            this.showReservationPopup = false;
            this.selectedRoom = null;
        },
        getReservationUrl(room) {
            // Construir URL con parámetros codificados para asegurar que lleguen
            const baseUrl = `/hotels/reception/${room.id}/rent`;
            const params = new URLSearchParams({
                is_reservation: 'true',
                t: Date.now().toString(),
                source: 'calendar'
            });
            return `${baseUrl}?${params.toString()}`;
        },
        deleteReservation(reservation) {
            const name = reservation.customer_name || (reservation.customer && reservation.customer.name) || 'esta reserva';
            this.$confirm(`¿Está seguro de eliminar la reserva de ${name}?`, 'Eliminar Reserva', {
                confirmButtonText: 'Eliminar',
                cancelButtonText: 'Cancelar',
                type: 'warning',
                confirmButtonClass: 'el-button--danger'
            }).then(() => {
                this.deleting = true;
                this.$http.delete(`/hotels/reservations/calendar/${reservation.id}/delete`)
                    .then(response => {
                        if (response.data?.success === false) {
                            this.$message.error(response.data.message || 'No se pudo eliminar la reserva.');
                            return;
                        }
                        this.$message.success(response.data?.message || 'Reserva eliminada exitosamente');
                        this.showDetail = false;
                        this.loadReservations();
                    })
                    .catch(error => {
                        const msg = error?.response?.data?.message || 'Error al eliminar la reserva.';
                        this.$message.error(msg);
                    })
                    .finally(() => {
                        this.deleting = false;
                    });
            }).catch(() => { /* cancelado */ });
        },
    }
}
</script>

<style scoped>
/* ════════════════════════════════════════════════
   RESERVATION CALENDAR — Cloudbeds-style Timeline
   ════════════════════════════════════════════════ */

.rcal {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    font-size: 13px;
    color: #333;
}

/* ── Toolbar ── */
.rcal-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #fff;
    border: 1px solid #dce0e6;
    border-radius: 8px;
    padding: 8px 14px;
    margin-bottom: 0;
    gap: 12px;
    flex-wrap: wrap;
}
.rcal-tb-left, .rcal-tb-right { display: flex; align-items: center; gap: 10px; }
.rcal-tb-center { font-weight: 600; color: #374151; }

.rcal-view-btns { display: flex; align-items: center; gap: 2px; }
.rcal-vbtn {
    display: flex; align-items: center; justify-content: center;
    width: 34px; height: 34px; border: 1px solid #dce0e6; background: #fff;
    border-radius: 6px; color: #6b7280; cursor: pointer; transition: all .15s;
}
.rcal-vbtn:hover { background: #f3f4f6; color: #374151; }
.rcal-vbtn.active { background: #f0f4ff; border-color: #a5b4fc; color: #4f46e5; }
.rcal-vbtn-add { background: #10b981; border-color: #10b981; color: #fff; }
.rcal-vbtn-add:hover { background: #059669; border-color: #059669; color: #fff; }

.rcal-nav { display: flex; align-items: center; background: #f3f4f6; border-radius: 6px; padding: 2px; gap: 1px; }
.rcal-nav-btn {
    display: flex; align-items: center; justify-content: center;
    width: 30px; height: 30px; border: none; background: transparent;
    border-radius: 5px; color: #6b7280; cursor: pointer; font-size: 12px; transition: all .12s;
}
.rcal-nav-btn:hover { background: #fff; color: #111; box-shadow: 0 1px 3px rgba(0,0,0,.1); }
.rcal-nav-today { width: auto; padding: 0 14px; font-weight: 700; font-size: 12px; letter-spacing: .3px; }

/* Period selector (día/semana/quincena/mes) */
.rcal-period-btns { display: flex; align-items: center; background: #f3f4f6; border-radius: 6px; padding: 2px; gap: 1px; }
.rcal-pbtn {
    border: none; background: transparent; cursor: pointer;
    padding: 0 12px; height: 30px; border-radius: 5px;
    font-size: 12px; font-weight: 600; color: #6b7280; transition: all .12s;
}
.rcal-pbtn:hover { background: #fff; color: #111; }
.rcal-pbtn.active { background: #4f46e5; color: #fff; box-shadow: 0 1px 3px rgba(79,70,229,.3); }

.rcal-month-title { font-size: 15px; font-weight: 700; color: #111827; }

.rcal-select {
    appearance: none; -webkit-appearance: none;
    background: #fff url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e") right 8px center/14px no-repeat;
    border: 1px solid #dce0e6; border-radius: 6px; padding: 6px 30px 6px 10px;
    font-size: 12px; color: #374151; cursor: pointer; outline: none; transition: all .12s;
}
.rcal-select:focus { border-color: #818cf8; box-shadow: 0 0 0 2px rgba(99,102,241,.12); }
.rcal-tb-label { font-size: 13px; font-weight: 600; color: #6b7280; padding: 4px 12px; background: #f3f4f6; border-radius: 6px; }

.rcal-search-box {
    display: flex; align-items: center; gap: 6px;
    border: 1px solid #dce0e6; border-radius: 6px; padding: 5px 10px;
    background: #fff; min-width: 240px;
}
.rcal-search-box svg { color: #9ca3af; flex-shrink: 0; }
.rcal-search-input {
    border: none; outline: none; font-size: 12px; color: #374151;
    background: transparent; width: 100%;
}

/* ── Calendar Container ── */
.rcal-container {
    border: 1px solid #dce0e6;
    border-top: none;
    background: #fff;
    border-radius: 0 0 8px 8px;
    overflow: hidden;
}
.rcal-scroll {
    overflow-x: auto;
    overflow-y: auto;
    max-height: calc(100vh - 240px);
    scroll-behavior: smooth;
    overscroll-behavior-x: contain;
}
.rcal-scroll::-webkit-scrollbar { width: 8px; height: 8px; }
.rcal-scroll::-webkit-scrollbar-track { background: #f9fafb; }
.rcal-scroll::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 4px; }
.rcal-scroll::-webkit-scrollbar-thumb:hover { background: #9ca3af; }

.rcal-grid { display: flex; flex-direction: column; }

/* ── Row base ── */
.rcal-row { display: flex; border-bottom: 1px solid #ebedf0; }
.rcal-room-cell {
    width: 160px; min-width: 160px; flex-shrink: 0;
    border-right: 2px solid #dce0e6;
    background: #fff;
    position: sticky; left: 0; z-index: 5;
}
.rcal-days-row { display: flex; flex: 1; min-width: 0; position: relative; }

/* ── Global Header Row ── */
.rcal-row-header { background: #f8f9fb; border-bottom: 2px solid #dce0e6; position: sticky; top: 0; z-index: 12; }
.rcal-row-header .rcal-room-cell { background: #f8f9fb; }
.rcal-corner { display: flex; align-items: center; justify-content: center; }

.rcal-day-header {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    border-right: 1px solid #ebedf0; padding: 6px 2px; gap: 2px;
    flex-shrink: 0; transition: background .1s;
}
.rcal-day-header:last-child { border-right: none; }
.dh-today { background: rgba(59,130,246,.06); }
.dh-weekend { color: #9ca3af; }

.rcal-dh-avail { display: flex; align-items: center; justify-content: center; }
.rcal-dh-avail-num {
    display: flex; align-items: center; justify-content: center;
    width: 22px; height: 22px; border-radius: 50%;
    font-size: 10px; font-weight: 700; color: #fff;
    background: #3b82f6;
}
.dh-today .rcal-dh-avail-num { background: #10b981; }

.rcal-dh-date { text-align: center; }
.rcal-dh-dayname { font-size: 11px; font-weight: 700; color: #4b5563; text-transform: uppercase; }
.dh-today .rcal-dh-dayname { color: #2563eb; font-weight: 800; }

.rcal-dh-pct { font-size: 10px; font-weight: 700; }
.pct-full { color: #059669; }
.pct-high { color: #d97706; }
.pct-mid { color: #2563eb; }
.pct-low { color: #9ca3af; }

/* ── Category Row ── */
.rcal-row-category {
    background: #f1f3f5; cursor: pointer; border-bottom: 1px solid #dce0e6;
    transition: background .1s;
}
.rcal-row-category:hover { background: #e9ecef; }
.rcal-row-category .rcal-room-cell { background: #f1f3f5; }
.rcal-row-category:hover .rcal-room-cell { background: #e9ecef; }

.rcal-cat-label {
    display: flex; align-items: center; gap: 8px;
    padding: 8px 14px; font-size: 13px; font-weight: 700; color: #374151;
}
.rcal-chevron { transition: transform .2s; color: #6b7280; flex-shrink: 0; }
.rcal-chevron-open { transform: rotate(90deg); }

.rcal-day-cat-cell {
    border-right: 1px solid #e5e7eb; padding: 6px 4px;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
}
.rcal-day-cat-cell:last-child { border-right: none; }
.dcc-today { background: rgba(59,130,246,.04); }

.rcal-cat-stats { display: flex; flex-direction: column; align-items: center; gap: 1px; }
.rcal-cat-avail { font-size: 12px; font-weight: 700; color: #374151; }
.rcal-cat-price { font-size: 10px; color: #6b7280; }
.rcal-cat-price.price-highlight { color: #2563eb; text-decoration: underline; font-weight: 600; }

/* ── Room Row ── */
.rcal-row-room { min-height: 38px; transition: background .08s; }
.rcal-row-room:hover { background: #fafbfc; }
.rcal-row-room:hover .rcal-room-label { background: #fafbfc; }

.rcal-room-label {
    display: flex; align-items: center; justify-content: space-between;
    padding: 4px 12px; background: #fff; gap: 6px;
}
.rcal-room-name { font-size: 13px; font-weight: 600; color: #111827; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rcal-room-icons { display: flex; align-items: center; gap: 4px; }
.rcal-room-icon { font-size: 11px; width: 18px; height: 18px; display: flex; align-items: center; justify-content: center; border-radius: 3px; }
.ricon-ocupado { color: #dc2626; }
.ricon-disponible { color: #059669; }
.ricon-mantenimiento { color: #d97706; }
.ricon-limpieza { color: #2563eb; }

/* ── Day Cells ── */
.rcal-days-body { position: relative; overflow: visible; }
.rcal-day-cell {
    height: 38px; border-right: 1px solid #f0f1f3; cursor: pointer;
    flex-shrink: 0; transition: background .08s;
}
.rcal-day-cell:last-child { border-right: none; }
.rcal-day-cell:hover { background: rgba(59,130,246,.04); }
.dc-today { background: rgba(59,130,246,.03); }
.dc-weekend:not(.dc-today) { background: #fafbfc; }
/* Celdas marcadas mientras se arrastra para seleccionar varios días */
.rcal-day-cell.dc-selecting,
.rcal-day-cell.dc-selecting:hover { background: rgba(59,130,246,.22); }
.rcal-days-body { user-select: none; }

/* ── Vista por horas (modo Día) ── */
.rcal-hour-corner { font-size: 12px; font-weight: 700; color: #374151; }
.rcal-hour-header {
    height: 100%; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    font-size: 11px; font-weight: 600; color: #6b7280;
    border-right: 1px solid #eef0f2;
}
.rcal-hour-cat-cell {
    height: 100%; flex-shrink: 0; border-right: 1px solid #f0f1f3;
}
.rcal-hour-cell {
    height: 38px; flex-shrink: 0; cursor: pointer;
    border-right: 1px solid #f0f1f3; transition: background .08s;
}
.rcal-hour-cell:last-child { border-right: none; }
.rcal-hour-cell:hover { background: rgba(59,130,246,.06); }
/* Resaltado de la hora actual */
.rcal-hour-header.hh-now { color: #2563eb; font-weight: 800; background: rgba(59,130,246,.08); }
.rcal-hour-cell.hh-now,
.rcal-hour-cat-cell.hh-now { box-shadow: inset 1px 0 0 #3b82f6, inset -1px 0 0 #3b82f6; background: rgba(59,130,246,.05); }

/* ── Reservation Bars ── */
.rcal-bar {
    position: absolute; top: 3px; bottom: 3px;
    border-radius: 4px; z-index: 4; cursor: pointer;
    display: flex; align-items: center; padding: 0 8px;
    overflow: hidden; transition: filter .12s, box-shadow .12s;
    min-width: 20px;
}
.rcal-bar:hover {
    filter: brightness(.92);
    box-shadow: 0 3px 12px rgba(0,0,0,.15);
    z-index: 6;
}
.rcal-bar-stacked { padding: 0 6px; }
.rcal-bar-stacked .rcal-bar-text { font-size: 10px; line-height: 1; }
.rcal-bar-match { box-shadow: 0 0 0 2px #fff, 0 0 0 4px #2563eb; z-index: 7; }
.rcal-bar-text {
    font-size: 11px; font-weight: 600; color: #fff;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    text-shadow: 0 1px 2px rgba(0,0,0,.15);
}

/* ── Colores por ESTADO DE PAGO (barras vivas: reserva o estancia en curso) ──
   Verde = pagado · Ámbar = adelanto/parcial · Rojo = sin pagar.
   El color de pago es de FONDO sólido; el patrón (rayado/sólido) distingue si
   es una reserva futura o una estancia en curso (ver .bar-booking / .bar-stay). */
.bars-paid    { background-color: #43a047; }
.bars-partial { background-color: #fb8c00; }
.bars-unpaid  { background-color: #e53935; }

.rcal-bar-ico { margin-right: 4px; font-size: 10px; line-height: 1; }

/* Reserva FUTURA (📅): rayas translúcidas sobre el color de pago.
   Estancia EN CURSO (🛏️): color sólido + filo izquierdo (huésped ya ingresó). */
.bar-booking {
    background-image: repeating-linear-gradient(135deg,
        rgba(255,255,255,.30) 0, rgba(255,255,255,.30) 7px,
        rgba(255,255,255,0) 7px, rgba(255,255,255,0) 14px);
}
.bar-stay { box-shadow: inset 4px 0 0 rgba(0,0,0,.30); }

/* Barra de mantenimiento (rayado gris con acento ámbar). */
.rcal-bar-maintenance {
    background: repeating-linear-gradient(45deg, #9ca3af, #9ca3af 8px, #6b7280 8px, #6b7280 16px);
    z-index: 4;
}
.rcal-bar-maintenance .rcal-bar-text {
    color: #fff;
    text-shadow: 0 1px 2px rgba(0,0,0,.35);
    font-weight: 700;
}
.rcal-bar-maintenance:hover {
    filter: brightness(0.95);
    box-shadow: 0 0 0 2px rgba(245,158,11,.6);
}

/* ── Terminadas (el pago ya no se muestra: es historia) ── */
.bars-finalized { background-color: #90a4ae; }          /* plomo */
.bars-cancelled { background-color: #b0908f; opacity: .75; } /* rojo grisáceo apagado */
.bars-cancelled .rcal-bar-text { text-decoration: line-through; }

/* ── Empty state ── */
.rcal-empty {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    padding: 60px 20px; color: #b0b7c3; gap: 10px; font-size: 14px; font-weight: 500;
}

/* ── Legend ── */
.rcal-legend {
    display: flex; align-items: center; gap: 16px; flex-wrap: wrap;
    padding: 10px 16px; margin-top: 10px;
    background: #fff; border: 1px solid #dce0e6; border-radius: 8px;
}
.rcal-lg-item { display: flex; align-items: center; gap: 5px; font-size: 12px; color: #6b7280; font-weight: 500; }
.rcal-lg-dot {
    width: 14px; height: 14px; border-radius: 3px; flex-shrink: 0; display: inline-block;
}
.rcal-lg-title { font-size: 12px; font-weight: 700; color: #374151; }
.rcal-lg-sep { width: 1px; height: 14px; background: #dce0e6; }
.lg-paid { background: #43a047; }
.lg-partial { background: #fb8c00; }
.lg-unpaid { background: #e53935; }
.lg-booking {
    background-color: #78909c;
    background-image: repeating-linear-gradient(135deg, rgba(255,255,255,.55) 0 3px, rgba(255,255,255,0) 3px 6px);
}
.lg-stay { background: #78909c; box-shadow: inset 3px 0 0 rgba(0,0,0,.35); }
.lg-finalized { background: #90a4ae; }
.lg-cancelled { background: #b0908f; }
.lg-maint { background: repeating-linear-gradient(45deg, #9ca3af, #9ca3af 3px, #6b7280 3px, #6b7280 6px); }

/* ── Detail Modal ── */
.rcal-modal-title { display: flex; align-items: center; gap: 10px; }
.rcal-modal-title > span:first-child { font-size: 18px; font-weight: 800; color: #111827; }
.rcal-modal-badge {
    font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: .5px;
    padding: 3px 10px; border-radius: 6px; color: #fff;
}
.rcal-det-debt { font-weight: 700; }
.rcal-det-debt.debt-paid { color: #2e7d32; }
.rcal-det-debt.debt-partial { color: #ef6c00; }
.rcal-det-debt.debt-unpaid { color: #c62828; }
.mbadge-confirmed { background: #29b6f6; }
.mbadge-pending { background: #ffca28; color: #5d4037; }
.mbadge-cancelled { background: #e57373; }
.mbadge-checked_in { background: #4fc3f7; }
.mbadge-checked_out { background: #9575cd; }
.mbadge-ACTIVE { background: #66bb6a; }
.mbadge-FINALIZADO { background: #90a4ae; }
.mbadge-default { background: #9ca3af; }

.rcal-detail { display: flex; flex-direction: column; gap: 22px; }
.rcal-det-section {}
.rcal-det-title {
    display: flex; align-items: center; gap: 7px;
    font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: .6px;
    color: #9ca3af; margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid #f3f4f6;
}
.rcal-det-title svg { color: #c9cdd5; }
.rcal-det-fields { display: flex; flex-direction: column; gap: 8px; }
.rcal-det-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 20px; }
.rcal-det-field label {
    display: block; font-size: 10px; font-weight: 700; text-transform: uppercase;
    letter-spacing: .3px; color: #b0b7c3; margin-bottom: 1px;
}
.rcal-det-field span { font-size: 14px; font-weight: 600; color: #111827; }
.rcal-det-price span { font-size: 20px; font-weight: 800; color: #059669; }
.rcal-det-notes { font-size: 13px; color: #6b7280; line-height: 1.5; margin: 0; background: #f9fafb; padding: 10px 14px; border-radius: 8px; }
.rcal-modal-footer { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: 8px; }
/* En el celular los botones (Constancia, Eliminar, Cambiar habitación, Editar, Gestionar)
   no caben en una fila y se salían de la pantalla: se acomodan en varias filas. */
.rcal-modal-footer > .el-button + .el-button,
.rcal-modal-footer > .el-dropdown { margin-left: 0 !important; }
@media (max-width: 600px) {
    .rcal-modal-footer > .el-button,
    .rcal-modal-footer > .el-dropdown { flex: 1 1 calc(50% - 8px); }
    .rcal-modal-footer > .el-dropdown ::v-deep .el-button-group { display: flex; width: 100%; }
    .rcal-modal-footer > .el-dropdown ::v-deep .el-button-group > .el-button:first-child { flex: 1; }
}

/* ── Action choice (reservar / mantenimiento) ── */
.rcal-action-body { display: flex; flex-direction: column; gap: 12px; }
.rcal-action-info {
    display: flex; flex-direction: column; gap: 2px;
    padding: 10px 14px; background: #f8f9fb; border: 1px solid #ebedf0; border-radius: 8px;
}
.rcal-action-room { font-size: 15px; font-weight: 800; color: #111827; }
.rcal-action-range { font-size: 13px; font-weight: 600; color: #6b7280; }
.rcal-action-opt {
    display: flex; align-items: center; gap: 14px; width: 100%;
    padding: 14px 16px; border: 1.5px solid #dce0e6; border-radius: 10px;
    background: #fff; cursor: pointer; text-align: left; transition: all .15s;
}
.rcal-action-opt:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,0,0,.08); }
.rcal-action-reserve:hover { border-color: #4f46e5; background: #f0f4ff; }
.rcal-action-maint:hover { border-color: #f59e0b; background: #fffbeb; }
.rcal-action-ico { font-size: 26px; line-height: 1; flex-shrink: 0; }
.rcal-action-txt { display: flex; flex-direction: column; gap: 2px; }
.rcal-action-txt b { font-size: 15px; font-weight: 700; color: #111827; }
.rcal-action-txt small { font-size: 12px; color: #6b7280; }
.rcal-action-hint { font-size: 12.5px; color: #6b7280; line-height: 1.5; margin: 4px 0 0; }

/* ── Exportar reservas ── */
.rcal-export-body { display: flex; flex-direction: column; gap: 14px; padding-top: 2px; }
.rcal-export-tabs {
    display: inline-flex;
    padding: 3px;
    gap: 3px;
    border-radius: 9px;
    background: #f3f4f6;
    align-self: flex-start;
}
.rcal-export-tab {
    border: 0;
    background: transparent;
    padding: 6px 16px;
    border-radius: 7px;
    font-size: 13px;
    font-weight: 600;
    color: #6b7280;
    cursor: pointer;
    transition: background .15s, color .15s;
}
.rcal-export-tab:hover { color: #374151; }
.rcal-export-tab.active { background: #fff; color: #111827; box-shadow: 0 1px 3px rgba(0,0,0,.10); }
.rcal-export-row { display: flex; flex-direction: column; gap: 5px; }
.rcal-export-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.rcal-export-row-2 > div { display: flex; flex-direction: column; gap: 5px; }
.rcal-export-row label,
.rcal-export-row-2 label {
    font-size: 12px;
    font-weight: 600;
    color: #374151;
}
.rcal-export-hint { font-size: 11.5px; color: #6b7280; line-height: 1.45; }

@media (max-width: 560px) {
    .rcal-export-row-2 { grid-template-columns: 1fr; }
}

/* ── Edit form layout ── */
.rcal-edit { padding-top: 4px; }
.rcal-edit-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px 16px;
}
.rcal-edit-field { margin-bottom: 0 !important; }
.rcal-edit-field-wide { grid-column: 1 / -1; }
.rcal-edit-field .el-form-item__label {
    font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .3px;
    color: #6b7280; padding: 0 0 2px 0; line-height: 1.2;
}
.rcal-edit-field .el-form-item__content { line-height: 1; }
@media (max-width: 640px) {
    .rcal-edit-grid { grid-template-columns: 1fr; }
}

/* ── Room Selection Grid ── */
.room-selection-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 12px;
    max-height: 300px;
    overflow-y: auto;
    padding: 8px 0;
}

.room-card {
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    padding: 12px;
    cursor: pointer;
    transition: all 0.2s ease;
    background: white;
}

.room-card-compact {
    padding: 10px;
}

.room-card:hover {
    border-color: #3b82f6;
    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
    transform: translateY(-2px);
}

.room-card-header {
    margin-bottom: 8px;
}

.room-card-header h4 {
    margin: 0 0 3px 0;
    font-size: 14px;
    font-weight: 600;
    color: #111827;
}

.room-card-compact .room-card-header h4 {
    font-size: 13px;
}

.room-category {
    font-size: 11px;
    color: #6b7280;
    background: #f3f4f6;
    padding: 2px 6px;
    border-radius: 12px;
    display: inline-block;
}

.room-card-body {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.room-status {
    font-size: 11px;
    font-weight: 500;
    padding: 3px 6px;
    border-radius: 4px;
    text-align: center;
    margin: 0;
}

.room-status.status-disponible {
    background: #dcfce7;
    color: #166534;
}

.room-status.status-ocupado {
    background: #fee2e2;
    color: #dc2626;
}

.room-status.status-limpieza {
    background: #fef3c7;
    color: #d97706;
}

.room-status.status-mantenimiento {
    background: #f3f4f6;
    color: #6b7280;
}

.room-price {
    font-size: 16px;
    font-weight: 700;
    color: #059669;
    margin: 0;
}

.room-card-compact .room-price {
    font-size: 14px;
}

/* ── Modal Compact Styles ── */
.rcal-modal-compact .el-dialog__header {
    padding: 12px 16px !important;
}

.rcal-modal-compact .el-dialog__body {
    padding: 0 16px 16px 16px !important;
}

.rcal-modal-compact .rcal-modal-title {
    font-size: 16px !important;
}

.rcal-modal-compact .rcal-modal-footer {
    padding: 8px 16px 16px !important;
}

/* ── Rent Iframe ── */
.iframe-container {
    width: 100%;
    height: 100%;
}

.rcal-modal-fullscreen {
    max-width: 95vw;
    max-height: 95vh;
}

.rcal-modal-fullscreen .el-dialog__body {
    padding: 0;
}

/* ── Responsive ── */
@media (max-width: 768px) {
    .rcal-toolbar { flex-direction: column; align-items: stretch; }
    .rcal-tb-left, .rcal-tb-right { justify-content: center; flex-wrap: wrap; }
    .rcal-room-cell { width: 120px; min-width: 120px; }
    .rcal-det-grid { grid-template-columns: 1fr; }
}
.rcal-days-body.rcal-drop-target { outline: 2px dashed #409eff; outline-offset: -2px; background: rgba(64, 158, 255, .08); }
.rcal-bar[draggable="true"] { cursor: grab; }
</style>
