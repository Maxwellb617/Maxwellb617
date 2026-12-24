create table if not exists tutor_daily_usage (
  viewer text not null,
  day text not null,
  used integer not null default 0,
  primary key (viewer, day)
);
