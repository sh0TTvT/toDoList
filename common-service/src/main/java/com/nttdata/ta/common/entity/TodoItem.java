package com.nttdata.ta.common.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class TodoItem {
    
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;
    
    private String category;
    private String name;
    private boolean complete;
    private Long userId;  // 添加用户ID，关联到用户
    
    public TodoItem(String category, String name, Long userId) {
        this.category = category;
        this.name = name;
        this.complete = false;
        this.userId = userId;
    }
} 