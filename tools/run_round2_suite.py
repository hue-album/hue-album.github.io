# -*- coding: utf-8 -*-
"""一鍵執行第二輪完整建置、靜態檢查、前後效能基準對比與桌機＋手機完整驗證，並保存完整 stdout/stderr/exit code。"""

import argparse
import json
import os
import subprocess
import sys

TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.dirname(TOOLS_DIR)


def run_and_log(name, cmd, out_dir):
    res = subprocess.run(cmd, cwd=REPO_ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace", env={**os.environ, 'PYTHONUTF8': '1'}, timeout=600)
    with open(os.path.join(out_dir, f"{name}.stdout.log"), "w", encoding="utf-8") as f:
        f.write(res.stdout)
    with open(os.path.join(out_dir, f"{name}.stderr.log"), "w", encoding="utf-8") as f:
        f.write(res.stderr)
    with open(os.path.join(out_dir, f"{name}.exitcode.txt"), "w", encoding="utf-8") as f:
        f.write(f"{res.returncode}\n")
    print(f"[{name}] exit={res.returncode}", flush=True)
    if res.stdout:
        print(res.stdout.rstrip(), flush=True)
    if res.stderr:
        print(f"[{name} STDERR]\n{res.stderr.rstrip()}", flush=True)
    return res.returncode


def build_comparison(baseline_path, round2_path, out_path):
    if not (os.path.isfile(baseline_path) and os.path.isfile(round2_path)):
        return None
    b = json.load(open(baseline_path, encoding="utf-8"))
    n = json.load(open(round2_path, encoding="utf-8"))

    def diff_num(old_v, new_v):
        if old_v is None or new_v is None:
            return {"before": old_v, "after": new_v, "delta": None}
        delta = round(new_v - old_v, 3)
        pct = round((delta / old_v) * 100.0, 2) if old_v != 0 else None
        return {"before": old_v, "after": new_v, "delta": delta, "delta_pct": pct}

    def compare_profile(bp, np):
        return {
            "gate_interactive_wall_ms": diff_num(bp["timings_ms"].get("gate_interactive_wall_ms"), np["timings_ms"].get("gate_interactive_wall_ms")),
            "three_ready_wall_ms": diff_num(bp["timings_ms"].get("three_ready_wall_ms"), np["timings_ms"].get("three_ready_wall_ms")),
            "unlock_to_visible_wall_ms": diff_num(bp["timings_ms"].get("unlock_to_visible_wall_ms"), np["timings_ms"].get("unlock_to_visible_wall_ms")),
            "dom_nodes_total": diff_num(bp["web_vitals"].get("domNodesTotal"), np["web_vitals"].get("domNodesTotal")),
            "fcp_ms": diff_num(bp["web_vitals"].get("fcpMs"), np["web_vitals"].get("fcpMs")),
            "lcp_ms_note_not_3d_ready": {
                **diff_num(bp["web_vitals"].get("lcpMs"), np["web_vitals"].get("lcpMs")),
                "before_element": bp["web_vitals"].get("lcpElement"),
                "after_element": np["web_vitals"].get("lcpElement"),
            },
            "long_task_total_ms": diff_num(bp["web_vitals"].get("longTaskTotalMs"), np["web_vitals"].get("longTaskTotalMs")),
            "drag_fps": diff_num(bp["drag_performance"].get("fps"), np["drag_performance"].get("fps")),
            "drag_p95_frame_ms": diff_num(bp["drag_performance"].get("p95_frame_ms"), np["drag_performance"].get("p95_frame_ms")),
            "drag_long_frames_gt50ms": diff_num(bp["drag_performance"].get("long_frames_gt50ms"), np["drag_performance"].get("long_frames_gt50ms")),
            "sleep_gate_raf_delta": diff_num(bp["sleep_checks"]["gate_locked"].get("raf_callback_delta"), np["sleep_checks"]["gate_locked"].get("raf_callback_delta")),
            "sleep_idle_raf_delta": diff_num(bp["sleep_checks"]["idle_scene"].get("raf_callback_delta"), np["sleep_checks"]["idle_scene"].get("raf_callback_delta")),
            "sleep_lightbox_raf_delta": diff_num(bp["sleep_checks"]["rgb_lightbox"].get("raf_callback_delta"), np["sleep_checks"]["rgb_lightbox"].get("raf_callback_delta")),
            "sleep_hidden_raf_delta": diff_num(bp["sleep_checks"]["background_tab_hidden"].get("raf_callback_delta"), np["sleep_checks"]["background_tab_hidden"].get("raf_callback_delta")),
            "draw_calls_home_assembled": diff_num(bp["renderer_info"]["home_assembled"].get("render_calls"), np["renderer_info"]["home_assembled"].get("render_calls")),
            "draw_calls_home_exploded": diff_num(bp["renderer_info"]["home_exploded"].get("render_calls"), np["renderer_info"]["home_exploded"].get("render_calls")),
            "draw_calls_music_mode": diff_num(bp["renderer_info"]["music_mode"].get("render_calls"), np["renderer_info"]["music_mode"].get("render_calls")),
            "triangles_home_assembled": diff_num(bp["renderer_info"]["home_assembled"].get("render_triangles"), np["renderer_info"]["home_assembled"].get("render_triangles")),
            "memory_geometries": diff_num(bp["renderer_info"]["home_assembled"].get("memory_geometries"), np["renderer_info"]["home_assembled"].get("memory_geometries")),
            "memory_textures": diff_num(bp["renderer_info"]["home_assembled"].get("memory_textures"), np["renderer_info"]["home_assembled"].get("memory_textures")),
            "estimated_gpu_memory_mb_estimate_only": diff_num(bp["renderer_info"]["home_assembled"].get("estimated_gpu_memory_mb"), np["renderer_info"]["home_assembled"].get("estimated_gpu_memory_mb")),
            "audio_requests_at_gate_ready": diff_num(bp["audio_network"].get("requests_at_gate_ready"), np["audio_network"].get("requests_at_gate_ready")),
            "audio_unique_tracks": {
                "before": bp["audio_network"].get("unique_tracks_requested"),
                "after": np["audio_network"].get("unique_tracks_requested"),
            },
        }

    comp = {
        "index_html_bytes": diff_num(b.get("index_html_bytes"), n.get("index_html_bytes")),
        "desktop": compare_profile(b["desktop"], n["desktop"]),
        "mobile": compare_profile(b["mobile"], n["mobile"]),
    }
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(comp, f, ensure_ascii=False, indent=2)
    print(f"[COMPARISON_SAVED] {out_path}", flush=True)
    return comp


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out-dir", default=os.path.join(REPO_ROOT, "artifacts", "round2"))
    parser.add_argument("--baseline-html-rel", default="artifacts/round2/baseline_6f958a0.html")
    parser.add_argument("--skip-browser", action="store_true", help="僅執行離線建置與靜態檢查（無瀏覽器模式）")
    args = parser.parse_args()

    out_dir = os.path.abspath(args.out_dir)
    os.makedirs(out_dir, exist_ok=True)

    rc = run_and_log(
        "01_build_round2",
        [sys.executable, os.path.join(TOOLS_DIR, "build_play_edition.py"), "--stats-out", os.path.join(out_dir, "build_stats.json")],
        out_dir,
    )
    if rc != 0:
        sys.exit(rc)

    rc = run_and_log(
        "02_check_generated_js",
        [sys.executable, os.path.join(TOOLS_DIR, "check_generated_js.py")],
        out_dir,
    )
    if rc != 0:
        sys.exit(rc)

    if args.skip_browser:
        print("[SUITE_OFFLINE_CHECKS_PASSED]", flush=True)
        return

    baseline_json = os.path.join(out_dir, "baseline_perf.json")
    round2_json = os.path.join(out_dir, "round2_perf.json")

    if os.path.isfile(os.path.join(REPO_ROOT, args.baseline_html_rel.replace("/", os.sep))):
        rc = run_and_log(
            "03_benchmark_baseline",
            [
                sys.executable,
                os.path.join(TOOLS_DIR, "benchmark_play_edition.py"),
                "--html-rel", args.baseline_html_rel,
                "--label", "baseline_6f958a0",
                "--out-json", baseline_json,
            ],
            out_dir,
        )
        if rc != 0:
            sys.exit(rc)

    rc = run_and_log(
        "04_benchmark_round2",
        [
            sys.executable,
            os.path.join(TOOLS_DIR, "benchmark_play_edition.py"),
            "--html-rel", "index.html",
            "--label", "round2_upgraded",
            "--out-json", round2_json,
        ],
        out_dir,
    )
    if rc != 0:
        sys.exit(rc)

    build_comparison(baseline_json, round2_json, os.path.join(out_dir, "perf_comparison.json"))

    rc = run_and_log(
        "05_verify_play_edition",
        [
            sys.executable,
            os.path.join(TOOLS_DIR, "verify_play_edition.py"),
            "--out-dir", os.path.join(out_dir, "screenshots"),
        ],
        out_dir,
    )
    sys.exit(rc)


if __name__ == "__main__":
    main()
