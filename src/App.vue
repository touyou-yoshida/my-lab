<template>
  <div id="app">
    <!-- ドラッグ可能なストップウォッチ -->
    <div
      class="stopwatch-container"
      :style="{ top: position.top + 'px', left: position.left + 'px' }"
      @mousedown="startDrag"
    >
      <h1>{{ getTimeStr() }}</h1>
      <div>
        <button v-if="status !== 'start'" @click="start()">スタート</button>
        <button v-else @click="stop()">ストップ</button>
      </div>
      <div>
        <button @click="reset()">リセット</button>
      </div>
    </div>

    <!-- テーブルA -->
    <table>
      <thead>
        <tr>
          <th>階層</th>
          <th>時間設定</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, index) in tableA" :key="index">
          <td>{{ row.name }}</td>
          <td
            v-for="(time, timeIndex) in row.times"
            :key="timeIndex"
            :class="{
              'highlight': convertToSeconds(time) <= formattedSeconds,
              'highlightNext': timeIndex === getFirstHighlightIndex(row.times),
              'flashing': isFlashing(time)
            }"
            class="time-cell"
          >
            {{ time }}
            <span v-if="isFlashing(time) && getDiffTime(time)" class="popup-diff">
              [+{{ getDiffTime(time) }}]
            </span>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- テーブルB -->
    <table>
      <thead>
        <tr>
          <th>階層</th>
          <th>時間設定</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, index) in tableB" :key="index">
          <td>{{ row.name }}</td>
          <td
            v-for="(time, timeIndex) in row.times"
            :key="timeIndex"
            :class="{
              'highlight': convertToSeconds(time) <= formattedSeconds,
              'highlightNext': timeIndex === getFirstHighlightIndex(row.times),
              'flashing': isFlashing(time)
            }"
            class="time-cell"
          >
            {{ time }}
            <span v-if="isFlashing(time) && getDiffTime(time)" class="popup-diff">
              [+{{ getDiffTime(time) }}]
            </span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script>
export default {
  data() {
    return {
      status: "clear",
      time: 0,
      startTime: null,
      stopTime: 0,
      dragging: false,
      offsetX: 0,
      offsetY: 0,
      position: { top: 20, left: 50 },
      tableA: [
        { name: "B3F-A", times: ["00:19"] },
        { name: "B4F-A", times: ["00:55", "01:30", "02:07", "02:42"] },
        { name: "B5F-A", times: ["01:29", "02:06", "02:41", "03:18", "03:53"] },
        { name: "B6F-A", times: ["02:05", "03:17", "03:52", "04:29"] },
        { name: "B7F-A", times: ["02:39", "03:16", "03:51", "04:28", "05:03"] },
        { name: "B8F-B 昇り階段左", times: ["03:15", "03:17", "03:52", "04:29", "05:02", "05:41", "06:14"] },
        { name: "B8F-B マップ右下", times: ["03:24", "04:12", "04:37", "05:00", "06:23", "06:25"] },
        { name: "B8F-A 下り階段下", times: ["04:35", "04:37", "04:43"] },
        { name: "B9F-S", times: ["04:59", "05:05", "05:34", "05:42", "06:11", "06:17", "06:46", "06:54", "07:23", "07:58"] },
        { name: "B10F-S", times: ["05:00", "05:19", "05:23", "05:44", "05:48", "06:09", "06:13", "06:32", "06:36", "06:57", "07:01", "07:22", "08:10"] },
        { name: "B13F-S", times: ["06:07", "06:13", "06:42", "06:50", "07:19", "07:25", "07:54", "08:02", "08:31", "08:37", "09:06", "09:14", "09:43"] },
        { name: "B14F-S", times: ["06:41", "06:49", "07:18", "07:53", "08:01", "08:30", "08:36", "09:05", "09:13", "09:42", "09:48", "10:19", "10:25"] }
      ],
      tableB: [
        { name: "B4F-A げんま", times: ["0:00"] },
        { name: "B5F-A げんま", times: ["0:37", "0:43", "1:12", "1:18", "1:49", "1:55"] },
        { name: "B6F-A げんま", times: ["1:11", "1:17", "1:48", "1:54", "2:25", "2:29", "3:00", "3:06", "3:32", "3:41"] },
        { name: "B7F-A げんま", times: ["1:47", "1:53", "2:24", "2:28", "2:59", "3:05", "3:32", "3:36", "3:40", "4:11", "4:17"] },
        { name: "B9F-S ソーマ", times: ["2:13", "2:19", "2:50", "2:56", "3:27", "3:31", "4:02", "4:08", "4:39", "4:43", "5:14", "5:20"] },
        { name: "B10F-S ソーマ", times: ["2:41", "2:43", "3:04", "3:08", "3:29", "3:33", "3:54", "3:56", "4:17", "4:21", "4:42", "4:44", "5:07", "5:09", "5:30", "5:34", "5:55", "5:57", "6:20", "6:22", "6:43", "6:47"] },
        { name: "B13F-S ソーマ", times: ["3:27", "3:58", "4:04", "4:35", "4:39", "5:10", "5:16", "5:47", "5:51", "6:22", "6:59", "7:03", "7:34", "7:40", "8:11", "8:15"] },
        { name: "B14F-S ソーマ", times: ["4:03", "4:38", "5:09", "5:15", "5:46", "5:50", "6:21", "6:27", "6:58", "7:02", "7:33", "7:39", "8:10", "8:14", "8:45", "8:51", "9:22", "9:26", "9:57", "10:03", "10:34", "10:38"] }
      ],
      timer: null,
    };
  },
  computed: {
    formattedSeconds() {
      return Math.floor(this.time / 1000);
    },
  },
  methods: {
    start() {
      this.status = "start";
      if (this.startTime === null) {
        this.startTime = Date.now();
      }
      this.timer = setInterval(() => {
        this.time = Date.now() - this.startTime + this.stopTime;
      }, 10);
    },
    stop() {
      if (this.timer) clearInterval(this.timer);
      this.status = "stop";
      this.startTime = null;
      this.stopTime = this.time;
    },
    reset() {
      this.stop();
      this.status = "clear";
      this.time = 0;
      this.startTime = null;
      this.stopTime = 0;
    },
    getTimeStr() {
      let ms = this.time % 1000;
      let s = Math.floor((this.time / 1000) % 60);
      let m = Math.floor((this.time / 60000) % 60);
      let h = Math.floor(this.time / 3600000);
      return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(Math.floor(ms / 10)).padStart(2, "0")}`;
    },
    convertToSeconds(time) {
      const [min, sec] = time.split(":").map(Number);
      return min * 60 + sec;
    },
    getFirstHighlightIndex(times) {
      for (let i = 0; i < times.length; i++) {
        if (this.convertToSeconds(times[i]) > this.formattedSeconds) {
          return i;
        }
      }
      return -1;
    },
    isFlashing(time) {
      const timeSec = this.convertToSeconds(time);
      const diff = timeSec - this.formattedSeconds;
      return diff > 0 && diff <= 10;
    },
    getDiffTime(time) {
      const targetSec = this.convertToSeconds(time);
      const currentSec = this.time / 1000; // 小数込みで現在秒を取得
      const diff = targetSec - currentSec;
    
      if (diff <= 0 || diff > 10) return null;
    
      const totalHundredths = Math.round(diff * 100);
      const seconds = Math.floor(totalHundredths / 100);
      const frames = totalHundredths % 100;
    
      return `${String(seconds).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;
    },
    startDrag(e) {
      this.dragging = true;
      this.offsetX = e.clientX - this.position.left;
      this.offsetY = e.clientY - this.position.top;
      document.addEventListener("mousemove", this.onDrag);
      document.addEventListener("mouseup", this.stopDrag);
    },
    onDrag(e) {
      if (this.dragging) {
        this.position.left = e.clientX - this.offsetX;
        this.position.top = e.clientY - this.offsetY;
      }
    },
    stopDrag() {
      this.dragging = false;
      document.removeEventListener("mousemove", this.onDrag);
      document.removeEventListener("mouseup", this.stopDrag);
    },
  },
};
</script>

<style scoped>
.stopwatch-container {
  position: fixed;
  cursor: move;
  background-color: white;
  padding: 10px;
  border: 1px solid #ddd;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  z-index: 10;
  text-align: center;
}
.time-cell {
  position: relative; /* 必須 */
}

.popup-diff {
  position: absolute;
  top: -1.2em;
  right: 0.2em;
  font-size: 0.75em;
  background-color: rgba(255, 204, 204, 0.9);
  padding: 2px 4px;
  border-radius: 4px;
  color: #000;
  font-weight: bold;
  white-space: nowrap;
  z-index: 2;
  pointer-events: none;
}

table {
  margin-top: 80px;
  border-collapse: collapse;
  width: 100%;
}

th, td {
  padding: 8px;
  text-align: center;
  border: 1px solid #ddd;
}

th {
  background-color: #f4f4f4;
}

.highlight {
  background-color: #D3D3D3;
  font-weight: bold;
}

.highlightNext {
  background-color: lightgreen;
  font-weight: bold;
}

.flashing {
  animation: flashing 1s infinite;
}

@keyframes flashing {
  0% { background-color: #FFCCCB; }
  50% { background-color: transparent; }
  100% { background-color: #FFCCCB; }
}
</style>
