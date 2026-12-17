"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

const categories = ["운동", "스터디", "취미", "기타"] as const;
const days = ["월요일", "화요일", "수요일", "목요일", "금요일", "토요일", "일요일"] as const;

type Category = (typeof categories)[number];
type Day = (typeof days)[number];
type CategoryFilter = "전체" | Category;

const categoryFilters: CategoryFilter[] = ["전체", ...categories];

type Meeting = {
  id: string;
  title: string;
  category: Category;
  day: Day;
  time: string;
  place: string;
  description: string;
  supplies: string[];
};

type MeetingForm = {
  category: Category | "";
  title: string;
  day: Day | "";
  time: string;
  place: string;
  description: string;
  supplies: string[];
};

const initialMeetings: Meeting[] = [
  {
    id: "weekend-running",
    title: "주말 러닝 모임",
    category: "운동",
    day: "토요일",
    time: "09:00",
    place: "시민공원 정문",
    description: "함께 30분 동안 가볍게 달리는 모임",
    supplies: ["운동화", "물"],
  },
  {
    id: "web-dev-study",
    title: "웹 개발 스터디",
    category: "스터디",
    day: "일요일",
    time: "14:00",
    place: "학습실 201호",
    description: "공부한 내용을 공유하고 함께 실습하는 모임",
    supplies: ["노트북", "충전기"],
  },
  {
    id: "evening-reading",
    title: "책 읽는 저녁",
    category: "취미",
    day: "금요일",
    time: "19:00",
    place: "작은도서관",
    description: "읽고 있는 책을 소개하고 이야기하는 모임",
    supplies: ["읽고 있는 책"],
  },
  {
    id: "morning-yoga",
    title: "아침 요가 클래스",
    category: "운동",
    day: "수요일",
    time: "07:00",
    place: "주민센터 다목적실",
    description: "출근 전 몸을 깨우는 가벼운 요가 모임",
    supplies: ["요가매트", "편한 옷"],
  },
  {
    id: "english-conversation",
    title: "영어 회화 스터디",
    category: "스터디",
    day: "화요일",
    time: "20:00",
    place: "역 앞 카페",
    description: "주제를 정해 영어로 자유롭게 대화하는 모임",
    supplies: ["필기도구"],
  },
  {
    id: "board-game-night",
    title: "보드게임 나잇",
    category: "기타",
    day: "목요일",
    time: "19:30",
    place: "보드게임 카페",
    description: "다양한 보드게임을 함께 즐기며 친해지는 모임",
    supplies: ["간식"],
  },
];

// 목록에 보일지 판단하는 유일한 기준. 목록과 상세 닫기가 함께 쓴다.
// favoriteIds가 주어지면(즐겨찾기만 보기) 즐겨찾기한 모임만 통과시킨다.
function matchesFilters(
  meeting: Meeting,
  category: CategoryFilter,
  query: string,
  favoriteIds: string[] | null,
) {
  if (favoriteIds !== null && !favoriteIds.includes(meeting.id)) {
    return false;
  }
  if (category !== "전체" && meeting.category !== category) {
    return false;
  }
  const keyword = query.trim().toLowerCase();
  return keyword === "" || meeting.title.toLowerCase().includes(keyword);
}

const emptyForm: MeetingForm = {
  category: "",
  title: "",
  day: "",
  time: "",
  place: "",
  description: "",
  supplies: [""],
};

export default function Home() {
  const [meetings, setMeetings] = useState<Meeting[]>(initialMeetings);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<MeetingForm>(emptyForm);
  const [formError, setFormError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>("전체");
  const [searchQuery, setSearchQuery] = useState("");
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  // 랜덤뽑기 범위. 화면의 즐겨찾기 필터(showFavoritesOnly)와 따로 동작한다.
  const [randomFavoritesOnly, setRandomFavoritesOnly] = useState(false);
  const nextIdRef = useRef(1);
  const formRef = useRef<HTMLFormElement>(null);

  const selectedMeeting = meetings.find((meeting) => meeting.id === selectedId) ?? null;
  const isEditing = editingId !== null;
  const favoriteFilter = showFavoritesOnly ? favoriteIds : null;
  const visibleMeetings = meetings.filter((meeting) =>
    matchesFilters(meeting, selectedCategory, searchQuery, favoriteFilter),
  );
  const isSearching = searchQuery.trim() !== "";
  const favoriteCount = meetings.filter((meeting) => favoriteIds.includes(meeting.id)).length;

  // 상세로 보던 모임이 바뀐 조건의 목록에서 사라지면 상세를 닫는다.
  function closeDetailIfHidden(
    category: CategoryFilter,
    query: string,
    favorites: string[] | null,
  ) {
    if (selectedMeeting && !matchesFilters(selectedMeeting, category, query, favorites)) {
      setSelectedId(null);
    }
  }

  function selectCategory(category: CategoryFilter) {
    setSelectedCategory(category);
    closeDetailIfHidden(category, searchQuery, favoriteFilter);
  }

  function changeSearchQuery(query: string) {
    setSearchQuery(query);
    closeDetailIfHidden(selectedCategory, query, favoriteFilter);
  }

  function toggleFavoritesOnly() {
    const next = !showFavoritesOnly;
    setShowFavoritesOnly(next);
    closeDetailIfHidden(selectedCategory, searchQuery, next ? favoriteIds : null);
  }

  function toggleFavorite(meetingId: string) {
    const nextIds = favoriteIds.includes(meetingId)
      ? favoriteIds.filter((id) => id !== meetingId)
      : [...favoriteIds, meetingId];
    setFavoriteIds(nextIds);
    // 즐겨찾기만 보는 중에 해제하면 그 모임이 목록에서 빠지므로 상세도 함께 닫는다.
    closeDetailIfHidden(selectedCategory, searchQuery, showFavoritesOnly ? nextIds : null);
  }

  // 화면 목록(검색·분류·즐겨찾기 필터)과 상관없이 원본 목록에서 뽑는다.
  // 상태를 바꾸지 않으므로 알림 외에 화면은 그대로다.
  function pickRandomMeeting() {
    const pool = randomFavoritesOnly
      ? meetings.filter((meeting) => favoriteIds.includes(meeting.id))
      : meetings;
    if (pool.length === 0) {
      window.alert(randomFavoritesOnly ? "즐겨찾기한 모임이 없어요." : "뽑을 모임이 없어요.");
      return;
    }
    const picked = pool[Math.floor(Math.random() * pool.length)];
    window.alert(`오늘의 모임: ${picked.title}`);
  }

  useEffect(() => {
    if (isFormOpen) {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [isFormOpen, editingId]);

  function updateField<K extends keyof MeetingForm>(key: K, value: MeetingForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function updateSupply(index: number, value: string) {
    setForm((prev) => ({
      ...prev,
      supplies: prev.supplies.map((supply, i) => (i === index ? value : supply)),
    }));
  }

  function addSupplyField() {
    setForm((prev) => ({ ...prev, supplies: [...prev.supplies, ""] }));
  }

  function openForm() {
    setForm(emptyForm);
    setFormError("");
    setEditingId(null);
    setIsFormOpen(true);
  }

  function openEditForm(meeting: Meeting) {
    setForm({
      category: meeting.category,
      title: meeting.title,
      day: meeting.day,
      time: meeting.time,
      place: meeting.place,
      description: meeting.description,
      supplies: meeting.supplies.length > 0 ? [...meeting.supplies] : [""],
    });
    setFormError("");
    setEditingId(meeting.id);
    setIsFormOpen(true);
  }

  function closeForm() {
    setForm(emptyForm);
    setFormError("");
    setEditingId(null);
    setIsFormOpen(false);
  }

  function deleteMeeting(meeting: Meeting) {
    if (!window.confirm(`'${meeting.title}' 모임을 삭제할까요?`)) {
      return;
    }
    setMeetings((prev) => prev.filter((item) => item.id !== meeting.id));
    setFavoriteIds((prev) => prev.filter((id) => id !== meeting.id));
    setSelectedId(null);
    if (editingId === meeting.id) {
      closeForm();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const title = form.title.trim();
    const place = form.place.trim();
    const description = form.description.trim();
    const supplies = form.supplies.map((supply) => supply.trim()).filter((supply) => supply !== "");

    if (
      form.category === "" ||
      form.day === "" ||
      form.time === "" ||
      title === "" ||
      place === "" ||
      description === "" ||
      supplies.length === 0
    ) {
      setFormError("모든 항목을 입력하고, 준비물은 한 개 이상 적어 주세요.");
      return;
    }

    const content = {
      title,
      category: form.category,
      day: form.day,
      time: form.time,
      place,
      description,
      supplies,
    };

    if (editingId !== null) {
      setMeetings((prev) =>
        prev.map((meeting) => (meeting.id === editingId ? { ...meeting, ...content } : meeting)),
      );
    } else {
      const newMeeting: Meeting = { id: `meeting-${nextIdRef.current}`, ...content };
      nextIdRef.current += 1;
      setMeetings((prev) => [...prev, newMeeting]);
    }

    // 생성·수정한 모임이 필터나 검색에 가려지지 않도록 전체 보기로 되돌린다.
    setSelectedCategory("전체");
    setSearchQuery("");
    setShowFavoritesOnly(false);
    closeForm();
  }

  return (
    <div className="page">
      <header className="site-header">
        <h1 className="site-title">모임한칸</h1>
        <p className="site-subtitle">가까운 곳에서 열리는 소모임을 둘러보세요.</p>
      </header>

      <main className="content">
        <section aria-labelledby="meeting-list-title">
          <div className="section-header">
            <h2 id="meeting-list-title" className="section-title">
              모임 목록 <span className="list-count">({visibleMeetings.length})</span>
            </h2>
            <div className="random-pick">
              <button type="button" className="button button-primary" onClick={pickRandomMeeting}>
                랜덤뽑기
              </button>
              <label className="random-pick-option">
                <input
                  type="checkbox"
                  checked={randomFavoritesOnly}
                  onChange={(e) => setRandomFavoritesOnly(e.target.checked)}
                />
                즐겨찾기만 뽑기
              </label>
            </div>
          </div>

          {isFormOpen && (
            <form ref={formRef} className="create-card" onSubmit={handleSubmit} noValidate>
              <h3 className="create-title">{isEditing ? "모임 수정하기" : "새 모임 만들기"}</h3>

              <div className="field">
                <label htmlFor="create-category">카테고리</label>
                <select
                  id="create-category"
                  className="input"
                  value={form.category}
                  onChange={(e) => updateField("category", e.target.value as Category | "")}
                >
                  <option value="">선택해 주세요</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="create-title">제목</label>
                <input
                  id="create-title"
                  className="input"
                  type="text"
                  value={form.title}
                  onChange={(e) => updateField("title", e.target.value)}
                />
              </div>

              <div className="field">
                <span className="field-label">일시</span>
                <div className="field-row">
                  <select
                    className="input"
                    aria-label="요일"
                    value={form.day}
                    onChange={(e) => updateField("day", e.target.value as Day | "")}
                  >
                    <option value="">요일 선택</option>
                    {days.map((day) => (
                      <option key={day} value={day}>
                        {day}
                      </option>
                    ))}
                  </select>
                  <input
                    className="input"
                    type="time"
                    aria-label="시간"
                    value={form.time}
                    onChange={(e) => updateField("time", e.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="create-place">장소</label>
                <input
                  id="create-place"
                  className="input"
                  type="text"
                  value={form.place}
                  onChange={(e) => updateField("place", e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="create-description">소개</label>
                <textarea
                  id="create-description"
                  className="input textarea"
                  rows={3}
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                />
              </div>

              <div className="field">
                <span className="field-label">준비물</span>
                <div className="supply-inputs">
                  {form.supplies.map((supply, index) => (
                    <input
                      key={index}
                      className="input"
                      type="text"
                      aria-label={`준비물 ${index + 1}`}
                      placeholder={`준비물 ${index + 1}`}
                      value={supply}
                      onChange={(e) => updateSupply(index, e.target.value)}
                    />
                  ))}
                </div>
                <button type="button" className="button button-secondary" onClick={addSupplyField}>
                  + 준비물 칸 추가
                </button>
              </div>

              {formError && (
                <p className="form-error" role="alert">
                  {formError}
                </p>
              )}

              <div className="form-actions">
                <button type="submit" className="button button-primary">
                  {isEditing ? "수정" : "생성"}
                </button>
                <button type="button" className="button button-secondary" onClick={closeForm}>
                  취소
                </button>
              </div>
            </form>
          )}

          <div className="category-filter" role="group" aria-label="분류별 모임 보기">
            {categoryFilters.map((category) => {
              const isActive = category === selectedCategory;
              return (
                <button
                  key={category}
                  type="button"
                  className={isActive ? "button button-primary" : "button button-secondary"}
                  onClick={() => selectCategory(category)}
                  aria-pressed={isActive}
                >
                  {category}
                </button>
              );
            })}
            <button
              type="button"
              className={
                showFavoritesOnly
                  ? "button button-primary favorite-filter"
                  : "button button-secondary favorite-filter"
              }
              onClick={toggleFavoritesOnly}
              aria-pressed={showFavoritesOnly}
            >
              즐겨찾기({favoriteCount})
            </button>
            {!isFormOpen && (
              <button type="button" className="button button-primary" onClick={openForm}>
                생성하기
              </button>
            )}
          </div>

          <div className="search-field">
            <label htmlFor="meeting-search" className="visually-hidden">
              모임 제목 검색
            </label>
            <input
              id="meeting-search"
              className="input"
              type="search"
              placeholder="모임 제목으로 검색"
              value={searchQuery}
              onChange={(e) => changeSearchQuery(e.target.value)}
            />
          </div>

          {visibleMeetings.length === 0 && (
            <p className="list-empty" role="status">
              {isSearching
                ? "결과가 없습니다"
                : showFavoritesOnly
                  ? "즐겨찾기한 모임이 없어요."
                  : "이 분류의 모임이 아직 없어요."}
            </p>
          )}

          <ul className="meeting-list">
            {visibleMeetings.map((meeting) => {
              const isSelected = meeting.id === selectedId;
              const isFavorite = favoriteIds.includes(meeting.id);
              return (
                <li
                  key={meeting.id}
                  className={isSelected ? "meeting-card is-selected" : "meeting-card"}
                >
                  <div className="card-top">
                    <span className="category">{meeting.category}</span>
                    <button
                      type="button"
                      className={isFavorite ? "favorite-toggle is-active" : "favorite-toggle"}
                      onClick={() => toggleFavorite(meeting.id)}
                      aria-pressed={isFavorite}
                      aria-label={
                        isFavorite
                          ? `'${meeting.title}' 즐겨찾기 해제`
                          : `'${meeting.title}' 즐겨찾기 추가`
                      }
                    >
                      <span aria-hidden="true">{isFavorite ? "★" : "☆"}</span>
                    </button>
                  </div>
                  <h3 className="card-title">{meeting.title}</h3>
                  <p className="card-meta">
                    {meeting.day} {meeting.time}
                  </p>
                  <button
                    type="button"
                    className={isSelected ? "button button-selected" : "button button-primary"}
                    onClick={() => setSelectedId(meeting.id)}
                    aria-pressed={isSelected}
                    aria-controls="meeting-detail"
                  >
                    {isSelected ? "선택됨" : "상세 보기"}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section
          id="meeting-detail"
          className="detail"
          aria-labelledby="meeting-detail-title"
          aria-live="polite"
        >
          <h2 id="meeting-detail-title" className="section-title">
            모임 상세
          </h2>
          {selectedMeeting ? (
            <div className="detail-panel">
              <h3 className="detail-title">{selectedMeeting.title}</h3>
              <dl className="detail-list">
                <div className="detail-row">
                  <dt>일시</dt>
                  <dd>
                    {selectedMeeting.day} {selectedMeeting.time}
                  </dd>
                </div>
                <div className="detail-row">
                  <dt>장소</dt>
                  <dd>{selectedMeeting.place}</dd>
                </div>
                <div className="detail-row">
                  <dt>소개</dt>
                  <dd>{selectedMeeting.description}</dd>
                </div>
                <div className="detail-row">
                  <dt>준비물</dt>
                  <dd>
                    <ul className="supply-list">
                      {selectedMeeting.supplies.map((supply, index) => (
                        <li key={`${index}-${supply}`} className="supply-item">
                          {supply}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              </dl>
              <div className="detail-actions">
                <button
                  type="button"
                  className="button button-primary"
                  onClick={() => openEditForm(selectedMeeting)}
                >
                  수정
                </button>
                <button
                  type="button"
                  className="button button-danger"
                  onClick={() => deleteMeeting(selectedMeeting)}
                >
                  삭제
                </button>
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={() => setSelectedId(null)}
                >
                  닫기
                </button>
              </div>
            </div>
          ) : (
            <p className="detail-empty">모임 카드의 상세 보기 버튼을 눌러 주세요.</p>
          )}
        </section>
      </main>
    </div>
  );
}
