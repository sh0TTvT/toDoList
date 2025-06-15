package com.nttdata.ta.todo.repository;

import com.nttdata.ta.common.entity.TodoItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TodoItemRepository extends JpaRepository<TodoItem, Long> {
    
    List<TodoItem> findByUserId(Long userId);
    
    void deleteByUserId(Long userId);
} 