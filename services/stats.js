// Player stats stored in the `profiles` table (see db/schema.sql).
// Updating wins and streaks goes through the record_game() database function,
// so players cannot directly edit their own numbers from the browser console.
const Stats = {
  async myProfile() {
    const { data, error } = await Backend.client.from('profiles').select('*').maybeSingle();
    if (error) throw error;
    return data;
  },
  async record(didWin) {
    const { data, error } = await Backend.client.rpc('record_game', { did_win: didWin });
    if (error) throw error;
    return data;
  },
  async rename(userId, name) {
    const { error } = await Backend.client.from('profiles').update({ name }).eq('id', userId);
    if (error) throw error;
  },
  async leaderboard() {
    const { data, error } = await Backend.client.rpc('leaderboard', { min_games: 1, max_rows: 10 });
    if (error) throw error;
    return data;
  }
};
