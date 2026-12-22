# Variabel ini dipasang Claude Code, Antigravity, dan alat sejenis di terminal yang mereka jalankan
if [ -n "$CLAUDECODE$ANTIGRAVITY_AGENT$AI_AGENT" ]; then
  echo "Ditolak: commit dan push di repo ini tugas pengguna, bukan AI (RULE.md bagian 1)." >&2
  echo "Kalau kamu pengguna dan melihat pesan ini, jalankan dari terminal biasa di luar aplikasi AI." >&2
  exit 1
fi
