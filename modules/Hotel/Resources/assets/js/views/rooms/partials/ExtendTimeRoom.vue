<template>
  <div>

    <el-dialog
      :title="title"
      :visible="visible"
      @close="closeDialog"
      @open="create"
      width="60%"
    >
      <form :id="'dialog-form-' + _uid" autocomplete="off" @submit.prevent="onSubmit">
        <div class="form-body">

          <div class="row">
            <div
                class="col-6 col-md-4 form-group"
                :class="{ 'has-danger': errors.duration }"
            >
                <label class="control-label" for="duration">Cant. noches</label>
                <el-input-number
                    v-model="form.duration"
                    controls-position="right"
                    @change="updateDuration"
                    :min="min_duration"
                ></el-input-number>
                <small class="form-text text-muted" v-if="min_duration > 1">
                    {{ min_duration }} noche(s) ya pagada(s)
                </small>
                <small
                    class="form-control-feedback"
                    v-if="errors.duration"
                    v-text="errors.duration[0]"
                ></small>
            </div>
            <div
                class="col-6 col-md-4 form-group"
                :class="{ 'has-danger': errors.output_date }"
            >
                <label class="control-label">Fecha de salida</label>
                <el-date-picker
                    v-model="form.output_date"
                    type="date"
                    placeholder="Seleccione una fecha"
                    value-format="yyyy-MM-dd"
                    format="dd-MM-yyyy"
                    readonly
                ></el-date-picker>
                <small
                    class="form-control-feedback"
                    v-if="errors.output_date"
                    v-text="errors.output_date[0]"
                ></small>
            </div>
            <div
                class="col-6 col-md-4 form-group"
                :class="{ 'has-danger': errors.output_time }"
            >
                <label class="control-label">Hora de salida</label>
                <el-time-picker
                    v-model="form.output_time"
                    format="HH:mm"
                    value-format="HH:mm"
                    placeholder="Seleccione hora"
                    :picker-options="{ format: 'HH:mm' }"
                >
                </el-time-picker>
                <small
                    class="form-control-feedback"
                    v-if="errors.output_time"
                    v-text="errors.output_time[0]"
                ></small>
            </div>
          </div>

        </div>
      </form>
      <span slot="footer" class="dialog-footer">
        <el-button class="second-buton btn" @click="closeDialog" style="min-width: 78px;">Cancelar</el-button>
        <el-button
          native-type="submit"
          :form="'dialog-form-' + _uid"
          type="primary" :loading="loading"
          class="btn"
          :disabled="loading"
          style="min-width: 78px;"
          >Guardar</el-button
        >            
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  props: ['room','visible'],
  data() {
    return {
      form: {
        output_date: moment().format("YYYY-MM-DD"),
        output_time: moment().format("HH:mm:ss"),
        duration: 1
      },
      showDialog: false,
      title: 'Editar Estadía',
      errors: {},
      loading: false,
      item: {},
      item_debt: {},
      // Noches ya pagadas: la estadía no puede durar menos.
      min_duration: 1,
    }
  },
  methods: {
    initForm(){
      this.form = {
        output_date: moment().format("YYYY-MM-DD"),
        output_time: moment().format("HH:mm:ss"),
        duration: 1,
        item: {}
      }
      this.item = {}
    },
    closeDialog() {
      this.initForm()
      this.$emit("onRefresh")
      this.$emit("update:visible", false)
    },
    async create() {

      // console.log(this.room)
      this.form = {
        output_date: this.room.rent.output_date,
        output_time: this.room.rent.output_time,
        duration: this.room.rent.duration
      }
      this.min_duration = 1

      this.$http
          .get(`/hotels/reception/${this.room.rent.id}/rent/get-item`)
          .then(response => {
            const paid = response.data.data.item
            const nights = paid && paid.item ? parseInt(paid.item.quantity, 10) : 0
            this.min_duration = Math.max(1, nights || 0)
          })
    },
    updateDuration() {
      // Las noches se cuentan desde el check-in, no desde hoy: extender una
      // estadía iniciada ayer daba un día de salida de menos.
      const newDate = moment(this.room.rent.input_date, "YYYY-MM-DD").add(this.form.duration, "days")
      this.form.output_date = newDate.format("YYYY-MM-DD")

    },
    onSubmit() {
      this.loading = true
      this.$http
        .post(`/hotels/reception/${this.room.rent.id}/rent/extend-time`, {
          // El ítem de las noches extra lo arma el servidor con el precio registrado.
          duration: this.form.duration,
          output_date: this.form.output_date,
          output_time: this.form.output_time,
        })
        .then((response) => {
          this.$message.success(response.data.message);
          this.closeDialog()
        })
        .catch((error) => this.axiosError(error))
        .finally(() => (this.loading = false));
    }
  },


}
</script>